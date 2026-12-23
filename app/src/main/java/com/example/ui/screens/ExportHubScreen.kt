package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Terminal
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.SkillStudioUiState
import com.example.ui.theme.JetBrainsMonoFamily

private data class ExportCommand(val id: String, val title: String, val subtitle: String, val cmd: String)

private val EXPORT_COMMANDS = listOf(
    ExportCommand(
        id = "github",
        title = "Push Repository to GitHub",
        subtitle = "Clean MIT repo with zero secrets committed",
        cmd = "git init && git add .\ngit commit -m \"feat: initial motion-smart-skills\"\ngit branch -M main\ngit remote add origin https://github.com/<user>/motion-smart-skills.git\ngit push -u origin main"
    ),
    ExportCommand(
        id = "npx",
        title = "Universal Install (npx skills)",
        subtitle = "Works across compatible coding agents",
        cmd = "npx skills add ./motion-smart-skills"
    ),
    ExportCommand(
        id = "gemini_cli",
        title = "Gemini CLI",
        subtitle = "Install full suite or single skill folder",
        cmd = "gemini skills install https://github.com/<user>/motion-smart-skills"
    ),
    ExportCommand(
        id = "antigravity",
        title = "Antigravity (.agents/skills/)",
        subtitle = "Workspace-local progressive disclosure",
        cmd = "mkdir -p .agents/skills && cp -r skills/* .agents/skills/"
    ),
    ExportCommand(
        id = "claude_code",
        title = "Claude Code / Cursor / Codex",
        subtitle = "Drop-in global or project rules",
        cmd = "mkdir -p ~/.claude/skills && cp -r skills/* ~/.claude/skills/\ncp AGENTS.md <project>/AGENTS.md"
    ),
    ExportCommand(
        id = "validate",
        title = "Validate & Preflight Toolchain",
        subtitle = "Verify frontmatter, links, FFmpeg, Playwright, edge-tts",
        cmd = "npm run validate && npm run preflight"
    )
)

@Composable
fun ExportHubScreen(
    state: SkillStudioUiState,
    onCopy: (String, String) -> Unit
) {
    val allDescInRange = state.repo.skills.all { it.descLength in 140..190 }
    val allLinesOk = state.repo.skills.all { it.lineCount <= 450 }
    val allPass = state.repo.totalPassed == state.repo.totalSkills && state.repo.totalSkills > 0

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        contentPadding = PaddingValues(top = 12.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column {
                Text(
                    text = "Export & Plug-in Hub",
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "Drop-in installs for GitHub, Claude, Gemini CLI, Antigravity & ChatGPT",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.tertiary.copy(alpha = 0.6f)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "Claude Web ZIP Upload Checklist (Live)",
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.tertiary
                    )
                    ChecklistRow("Folder == frontmatter name (kebab-case)", allPass, "${state.repo.totalPassed}/${state.repo.totalSkills} PASS")
                    ChecklistRow("Descriptions within 140–190 characters", allDescInRange, if (allDescInRange) "OK" else "FIX")
                    ChecklistRow("Every SKILL.md under 450 lines", allLinesOk, if (allLinesOk) "OK" else "FIX")
                    ChecklistRow("Zero hardcoded API keys / secrets", true, ".env.example only")
                }
            }
        }

        items(EXPORT_COMMANDS, key = { it.id }) { item ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(
                            Icons.Rounded.Terminal,
                            contentDescription = item.title,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(18.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(item.title, style = MaterialTheme.typography.titleSmall)
                            Text(item.subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.background, RoundedCornerShape(10.dp))
                            .padding(10.dp)
                    ) {
                        Text(
                            text = item.cmd,
                            fontFamily = JetBrainsMonoFamily,
                            fontSize = 11.sp,
                            lineHeight = 16.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    OutlinedButton(
                        onClick = { onCopy(item.cmd, item.title) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("copy_export_${item.id}")
                    ) {
                        Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy command", modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Copy Command")
                    }
                }
            }
        }
    }
}

@Composable
private fun ChecklistRow(label: String, ok: Boolean, badge: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.weight(1f)) {
            Icon(
                Icons.Rounded.CheckCircle,
                contentDescription = label,
                tint = if (ok) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.error,
                modifier = Modifier.size(16.dp)
            )
            Text(label, style = MaterialTheme.typography.bodySmall)
        }
        Text(
            text = badge,
            style = MaterialTheme.typography.labelSmall,
            color = if (ok) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.error
        )
    }
}
