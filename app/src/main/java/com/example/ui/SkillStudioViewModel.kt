package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.example.data.RepoSnapshot
import com.example.data.SkillRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.sin
import kotlin.math.sqrt

enum class StudioTab(val route: String, val label: String) {
    LIBRARY("library", "Library"),
    MOTION_LAB("motion_lab", "Motion Lab"),
    SAFE_ZONE("safe_zone", "Safe Zone"),
    EXPORT("export", "Export")
}

data class MotionPersonality(
    val id: String,
    val label: String,
    val omega: Float,
    val zeta: Float,
    val bezier: String,
    val gsapEase: String
)

val MOTION_PERSONALITIES = listOf(
    MotionPersonality("snappy", "Snappy Tech", 24f, 0.82f, "cubic-bezier(0.22, 1, 0.36, 1)", "power3.out"),
    MotionPersonality("elastic", "Elastic Cartoon", 18f, 0.50f, "cubic-bezier(0.34, 1.56, 0.64, 1)", "back.out(1.7)"),
    MotionPersonality("editorial", "Luxury Editorial", 12f, 0.92f, "cubic-bezier(0.16, 1, 0.3, 1)", "expo.out"),
    MotionPersonality("doc", "Calm Documentary", 9f, 0.98f, "cubic-bezier(0.42, 0, 0.58, 1)", "sine.inOut")
)

enum class CaptionPreset(val label: String) {
    LOCKED_3D("locked-3d"),
    TELUGU_TANGLISH("telugu-tanglish")
}

data class SkillStudioUiState(
    val repo: RepoSnapshot = RepoSnapshot(emptyList(), emptyList(), 0, 0),
    val currentTab: StudioTab = StudioTab.LIBRARY,
    val selectedSkillName: String = "",
    val selectedFileLabel: String = "SKILL.md",
    val showEvals: Boolean = false,
    val showScriptsMode: Boolean = false,
    val selectedPersonalityId: String = "snappy",
    val omega: Float = 24f,
    val zeta: Float = 0.82f,
    val replayTrigger: Int = 0,
    val showSafeZones: Boolean = true,
    val captionPreset: CaptionPreset = CaptionPreset.TELUGU_TANGLISH,
    val captionText: String = "Every frame obeys seekTo(t)",
    val captionYPercent: Float = 70f
)

class SkillStudioViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = SkillRepository(application.applicationContext)
    private val _uiState = MutableStateFlow(loadInitial())
    val uiState: StateFlow<SkillStudioUiState> = _uiState.asStateFlow()

    private fun loadInitial(): SkillStudioUiState {
        val snapshot = repository.loadRepository()
        return SkillStudioUiState(
            repo = snapshot,
            selectedSkillName = snapshot.skills.firstOrNull()?.name.orEmpty()
        )
    }

    fun selectTab(tab: StudioTab) = _uiState.update { it.copy(currentTab = tab) }

    fun selectSkill(name: String) = _uiState.update {
        it.copy(
            selectedSkillName = name,
            selectedFileLabel = "SKILL.md",
            showEvals = false,
            showScriptsMode = false
        )
    }

    fun selectFile(label: String) = _uiState.update {
        it.copy(selectedFileLabel = label, showEvals = false)
    }

    fun toggleEvals(show: Boolean) = _uiState.update { it.copy(showEvals = show) }

    fun toggleScriptsMode(enabled: Boolean) = _uiState.update {
        val firstScript = it.repo.scripts.firstOrNull()?.label ?: "validate-skills.mjs"
        it.copy(
            showScriptsMode = enabled,
            showEvals = false,
            selectedFileLabel = if (enabled) firstScript else "SKILL.md"
        )
    }

    fun selectPersonality(preset: MotionPersonality) = _uiState.update {
        it.copy(
            selectedPersonalityId = preset.id,
            omega = preset.omega,
            zeta = preset.zeta,
            replayTrigger = it.replayTrigger + 1
        )
    }

    fun updateOmega(value: Float) = _uiState.update { it.copy(omega = value) }
    fun updateZeta(value: Float) = _uiState.update { it.copy(zeta = value) }
    fun replayMotion() = _uiState.update { it.copy(replayTrigger = it.replayTrigger + 1) }

    fun toggleSafeZones() = _uiState.update { it.copy(showSafeZones = !it.showSafeZones) }
    fun selectCaptionPreset(preset: CaptionPreset) = _uiState.update { it.copy(captionPreset = preset) }
    fun updateCaptionText(text: String) = _uiState.update { it.copy(captionText = text) }
    fun updateCaptionY(percent: Float) = _uiState.update { it.copy(captionYPercent = percent) }

    companion object {
        fun springAt(tSec: Float, omega: Float, zeta: Float): Float {
            if (tSec <= 0f) return 0f
            return when {
                zeta < 0.999f -> {
                    val wd = omega * sqrt(1f - zeta * zeta)
                    val env = exp((-zeta * omega * tSec).toDouble()).toFloat()
                    1f - env * (cos(wd * tSec) + ((zeta * omega) / wd) * sin(wd * tSec))
                }
                kotlin.math.abs(zeta - 1f) < 0.002f -> {
                    1f - exp((-omega * tSec).toDouble()).toFloat() * (1f + omega * tSec)
                }
                else -> {
                    val s = sqrt(zeta * zeta - 1f)
                    val r1 = -omega * (zeta - s)
                    val r2 = -omega * (zeta + s)
                    1f - (r2 * exp((r1 * tSec).toDouble()).toFloat() - r1 * exp((r2 * tSec).toDouble()).toFloat()) / (r2 - r1)
                }
            }
        }
    }
}
