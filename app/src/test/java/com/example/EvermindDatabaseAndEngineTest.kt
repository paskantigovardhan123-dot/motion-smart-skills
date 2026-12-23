package com.example

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import com.example.database.BackupManager
import com.example.database.BondType
import com.example.database.EvermindDatabase
import com.example.database.EvermindRepository
import com.example.database.MemoryTier
import kotlinx.coroutines.test.runTest
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class EvermindDatabaseAndEngineTest {

    private lateinit var context: Context
    private lateinit var db: EvermindDatabase
    private lateinit var repository: EvermindRepository
    private lateinit var backupManager: BackupManager

    @Before
    fun setUp() {
        context = ApplicationProvider.getApplicationContext()
        db = Room.inMemoryDatabaseBuilder(context, EvermindDatabase::class.java)
            .allowMainThreadQueries()
            .build()
        backupManager = BackupManager(context)
        repository = EvermindRepository(db.dao(), backupManager)
    }

    @After
    fun tearDown() {
        db.close()
    }

    @Test
    fun `agent creation enforces unique names and persists identities`() = runTest {
        repository.initializeIfNeeded()
        val created = repository.createAgent("Sentinel_05", "Verify lineage", 0.8f, 0.7f, 0.9f, 0.6f, 0.85f)
        assertTrue(created.isSuccess)
        val duplicate = repository.createAgent("sentinel_05", "Duplicate attempt", 0.5f, 0.5f, 0.5f, 0.5f, 0.5f)
        assertTrue(duplicate.isFailure)
        assertEquals(5, db.dao().countAgents())
    }

    @Test
    fun `memory persistence and summarization bound short-term logs`() = runTest {
        repository.initializeIfNeeded()
        val g1 = db.dao().getAgentByName("Genesis_01")!!
        repeat(6) { idx ->
            repository.storeMemory(g1.id, MemoryTier.SHORT_TERM, "Chat $idx", "Exchange details $idx")
        }
        val compressed = repository.summarizeMemoriesNow()
        assertTrue(compressed >= 3)
        val all = db.dao().getMemoriesForAgent(g1.id)
        assertTrue(all.any { it.isSummarized && it.tier == MemoryTier.LONG_TERM.name })
    }

    @Test
    fun `relationship development and voluntary termination work`() = runTest {
        repository.initializeIfNeeded()
        val g1 = db.dao().getAgentByName("Genesis_01")!!
        val g3 = db.dao().getAgentByName("Genesis_03")!!

        repository.establishOrStrengthenBond(g1.id, g3.id, grantConsent = false)
        val rel = db.dao().getRelationshipBetween(g1.id, g3.id)
        assertNotNull(rel)
        assertEquals(BondType.FRIEND.name, rel!!.bondType)

        repository.endRelationship(rel)
        val ended = db.dao().getRelationshipBetween(g1.id, g3.id)!!
        assertEquals(BondType.ENDED.name, ended.bondType)
        assertFalse(ended.consentA)
    }

    @Test
    fun `consent-based family creation and trait inheritance validate bounds`() = runTest {
        repository.initializeIfNeeded()
        val g1 = db.dao().getAgentByName("Genesis_01")!!
        val g2 = db.dao().getAgentByName("Genesis_02")!!

        // ELYSIUM-X blocks offspring when mutual consent has not been given
        val blocked = repository.executeElysium(
            source = "GENERATION CREATE illegal_child PARENTS Genesis_01, Genesis_02",
            activeAgentId = g1.id,
            privateMode = false
        )
        assertFalse(blocked.steps.first().success)

        // Form family with explicit mutual consent
        val fam = repository.createConsentFamily(g1.id, g2.id, "House Genesis").getOrThrow()
        val child = repository.createFamilyOffspring(fam, "Nova_01").getOrThrow()
        assertEquals(1, child.generation)
        assertEquals(g1.id, child.parentAId)
        assertEquals(g2.id, child.parentBId)
        assertTrue(child.traitCuriosity in 0.15f..0.99f)
        assertTrue(child.traitEmpathy in 0.15f..0.99f)
    }

    @Test
    fun `simulation engine advances day deterministically without mutating model weights`() = runTest {
        repository.initializeIfNeeded()
        val report = repository.advanceDay()
        assertEquals(1, report.day)
        assertTrue(report.interactions > 0)

        val events = db.dao().getAllEvolutionEvents()
        assertTrue(events.all { !it.modelWeightsChanged })

        val state = db.dao().getSimulationState()!!
        assertEquals(1, state.currentDay)
        assertTrue(db.dao().getAllAgents().all { it.ageDays >= 1 })
    }

    @Test
    fun `elysium interpreter executes valid commands and blocks unsafe scripts`() = runTest {
        repository.initializeIfNeeded()
        val g1 = db.dao().getAgentByName("Genesis_01")!!

        val ok = repository.executeElysium(
            source = "IDENTITY Genesis_01\nMEMORY STORE exp_100 SUMMARY \"Test note\"\nSTATUS",
            activeAgentId = g1.id,
            privateMode = false
        )
        assertTrue(ok.allowed)
        assertEquals(3, ok.steps.size)
        assertTrue(ok.steps.all { it.success })

        val blocked = repository.executeElysium(
            source = "SHELL rm -rf /",
            activeAgentId = g1.id,
            privateMode = false
        )
        assertFalse(blocked.allowed)
        assertTrue(db.dao().getAllSystemLogs().any { it.subsystem == "SANDBOX" })
    }

    @Test
    fun `database backup and recovery restores exact world snapshot`() = runTest {
        repository.initializeIfNeeded()
        repository.createAgent("ArchiveKeeper", "Test backup", 0.8f, 0.8f, 0.8f, 0.8f, 0.8f).getOrThrow()
        repository.advanceDay()
        val originalCount = db.dao().countAgents()
        val originalDay = db.dao().getSimulationState()!!.currentDay

        val meta = repository.createBackup("test_snap")
        assertTrue(meta.sizeBytes > 100)

        // Wipe and reset to Day 0
        repository.resetCivilization(999L)
        assertEquals(0, db.dao().getSimulationState()!!.currentDay)

        // Restore verified backup
        val restored = repository.restoreBackup(meta.fileName)
        assertTrue(restored.isSuccess)
        assertEquals(originalCount, db.dao().countAgents())
        assertEquals(originalDay, db.dao().getSimulationState()!!.currentDay)
        assertNotNull(db.dao().getAgentByName("ArchiveKeeper"))

        repository.deleteBackup(meta.fileName)
    }
}
