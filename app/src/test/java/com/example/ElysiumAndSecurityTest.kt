package com.example

import com.example.elysium.ElysiumCommand
import com.example.elysium.ElysiumGrammar
import com.example.elysium.ElysiumLexer
import com.example.elysium.ElysiumParser
import com.example.elysium.TokenType
import com.example.security.AgentPermission
import com.example.security.SecurityGuard
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ElysiumAndSecurityTest {

    @Test
    fun `lexer tokenizes core elysium-x script accurately`() {
        val src = """
            IDENTITY Genesis_01
            MEMORY STORE exp_001 SUMMARY "First dialogue"
            BOND ESTABLISH Genesis_02
        """.trimIndent()
        val tokens = ElysiumLexer().tokenize(src)
        assertTrue(tokens.any { it.type == TokenType.KEYWORD && it.lexeme == "IDENTITY" })
        assertTrue(tokens.any { it.type == TokenType.IDENT && it.lexeme == "Genesis_01" })
        assertTrue(tokens.any { it.type == TokenType.STRING && it.lexeme == "First dialogue" })
        assertEquals(TokenType.EOF, tokens.last().type)
    }

    @Test
    fun `parser produces typed AST for all step-1 commands`() {
        val src = """
            IDENTITY Genesis_01
            MEMORY STORE exp_01 SUMMARY "Learned syntax" TIER LONG_TERM
            BOND ESTABLISH Genesis_02
            KNOWLEDGE SHARE Genesis_02 TOPIC "consensus"
            LANGUAGE EVOLVE ELYSIUM-X_v1.1 SYMBOL SYNTH MEANING "Merge concepts"
            GENERATION CREATE offspring_001 PARENTS Genesis_01, Genesis_02
            PRIVATE SIGNAL Genesis_02 TAG SYNC PAYLOAD "Check summary"
            STATUS
            REPORT
        """.trimIndent()

        val result = ElysiumParser().parse(src)
        assertTrue("Expected zero parse errors, got: ${result.errors}", result.errors.isEmpty())
        assertEquals(9, result.commands.size)
        assertTrue(result.commands[0] is ElysiumCommand.Identity)
        assertTrue(result.commands[1] is ElysiumCommand.MemoryStore)
        assertTrue(result.commands[2] is ElysiumCommand.BondEstablish)
        assertTrue(result.commands[3] is ElysiumCommand.KnowledgeShare)
        assertTrue(result.commands[4] is ElysiumCommand.LanguageEvolve)
        val gen = result.commands[5] as ElysiumCommand.GenerationCreate
        assertEquals("offspring_001", gen.childName)
        assertEquals("Genesis_01", gen.parentA)
        assertEquals("Genesis_02", gen.parentB)
        assertTrue(result.commands[6] is ElysiumCommand.PrivateSignal)
        assertTrue(result.commands[7] is ElysiumCommand.Status)
        assertTrue(result.commands[8] is ElysiumCommand.Report)
    }

    @Test
    fun `language versioning protects core keywords and enforces format`() {
        assertTrue(ElysiumGrammar.isBackwardCompatible("HARMONY", "HARMONY <target>").first)
        assertFalse(ElysiumGrammar.isBackwardCompatible("MEMORY", "MEMORY <override>").first)
        assertFalse(ElysiumGrammar.isBackwardCompatible("bad_sym!", "EXTEND").first)
        assertFalse(ElysiumGrammar.isBackwardCompatible("NOVA", "REMOVE CORE IDENTITY").first)
    }

    @Test
    fun `private signal frame remains transparent and auditable`() {
        val frame = ElysiumGrammar.formatPrivateSignal(
            sender = "Genesis_01",
            target = "Genesis_02",
            tag = "sync_ok",
            payload = "Aligning memory tier",
            version = "ELYSIUM-X v1.0"
        )
        assertTrue(frame.contains("AUDIT=OPEN"))
        assertTrue(frame.contains("Aligning memory tier"))
        assertTrue(frame.contains("SYNC_OK"))
    }

    @Test
    fun `security guard blocks shell, runtime modification, and redacts secrets`() {
        val guard = SecurityGuard(maxActionsPerMinute = 3)
        assertFalse(guard.checkPermission(AgentPermission.SHELL_EXEC).allowed)
        assertFalse(guard.checkPermission(AgentPermission.MODIFY_RUNTIME).allowed)
        assertTrue(guard.checkPermission(AgentPermission.STORE_MEMORY).allowed)

        assertFalse(guard.inspectCodeSafety("SHELL rm -rf /system").allowed)
        assertFalse(guard.inspectCodeSafety("ProcessBuilder(\"ls\")").allowed)
        assertTrue(guard.inspectCodeSafety("IDENTITY Genesis_01").allowed)

        val redacted = guard.redactSecrets("token=sk-1234567890abcdefghij and api_key=MYSECRETKEY")
        assertFalse(redacted.contains("sk-1234567890"))
        assertTrue(redacted.contains("[REDACTED_SECRET]"))

        assertTrue(guard.allowRateLimited("test", nowMs = 1000L))
        assertTrue(guard.allowRateLimited("test", nowMs = 1100L))
        assertTrue(guard.allowRateLimited("test", nowMs = 1200L))
        assertFalse(guard.allowRateLimited("test", nowMs = 1300L))
    }
}
