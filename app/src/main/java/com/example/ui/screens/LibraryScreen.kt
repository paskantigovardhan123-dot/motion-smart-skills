package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Code
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Error
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.ui.SkillStudioUiState
import com.example.ui.theme.JetBrainsMonoFamily

private data class ShowcaseSlide(val skillId: String, val title: String, val subtitle: String, val drawableRes: Int)

private val SHOWCASE_SLIDES = listOf(
    ShowcaseSlide("motion-orchestrator", "6-Gate Orchestrator", "Auto-routes skills & intensity 1–5", R.drawable.img_skill_orchestrator),
    ShowcaseSlide("story-hook-and-retention", "Hooks & 7-Beat Arc", "21 formulas · 100-pt rubric", R.drawable.img_skill_story_retention),
    ShowcaseSlide("motion-design-brain", "Motion & Springs", "12 Disney rules · 60-30-10 color", R.drawable.img_skill_motion_brain),
    ShowcaseSlide("kinetic-graphics-packs", "11 Visual Presets", "locked-3d · PS1 · space · blueprint", R.drawable.img_skill_graphics_packs),
    ShowcaseSlide("html-to-video-engine", "Deterministic Engine", "seekTo(t) · ?render=1 · 9:16 guides", R.drawable.img_skill_html_engine),
    ShowcaseSlide("motion-qa-and-sound-master", "QA & Publishing", "6×3 sheet · -14 LUFS · upload queue", R.drawable.img_skill_qa_publisher)
)

@Composable
fun LibraryScreen(
    state: SkillStudioUiState,
    onSelectSkill: (String) -> Unit,
    onSelectFile: (String) -> Unit,
    onToggleEvals: (Boolean) -> Unit,
    onToggleScriptsMode: (Boolean) -> Unit,
    onCopy: (String, String) -> Unit
) {
    val activeSkill = state.repo.skills.firstOrNull { it.name == state.selectedSkillName }
        ?: state.repo.skills.firstOrNull()
    val displayedFiles = if (state.showScriptsMode) state.repo.scripts else activeSkill?.files.orEmpty()
    val activeFile = displayedFiles.firstOrNull { it.label == state.selectedFileLabel }
        ?: displayedFiles.firstOrNull()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        contentPadding = PaddingValues(top = 12.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Skill Library Explorer",
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "${state.repo.totalPassed}/${state.repo.totalSkills} skills PASS · ${state.repo.scripts.size} scripts · 48 eval prompts",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.tertiary
                    )
                }
                FilterChip(
                    selected = state.showScriptsMode,
                    onClick = { onToggleScriptsMode(!state.showScriptsMode) },
                    label = { Text("Scripts", style = MaterialTheme.typography.labelMedium) },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Rounded.Code,
                            contentDescription = "Toggle scripts browser",
                            modifier = Modifier.size(16.dp)
                        )
                    },
                    modifier = Modifier.testTag("toggle_scripts_chip")
                )
            }
        }

        if (!state.showScriptsMode) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "Visual Showcase · E2E Demo: Why Your Video Drops Frames",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.secondary
                    )
                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        items(SHOWCASE_SLIDES, key = { it.title }) { slide ->
                            Card(
                                onClick = { onSelectSkill(slide.skillId) },
                                shape = RoundedCornerShape(14.dp),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                modifier = Modifier
                                    .width(236.dp)
                                    .testTag("showcase_card_${slide.skillId}")
                            ) {
                                Column {
                                    Image(
                                        painter = painterResource(id = slide.drawableRes),
                                        contentDescription = slide.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(112.dp)
                                            .clip(RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp))
                                    )
                                    Column(modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp)) {
                                        Text(
                                            text = slide.title,
                                            style = MaterialTheme.typography.titleSmall,
                                            color = MaterialTheme.colorScheme.onSurface,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Text(
                                            text = slide.subtitle,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        if (!state.showScriptsMode) {
            item {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    items(state.repo.skills, key = { it.name }) { skill ->
                        val selected = skill.name == activeSkill?.name
                        Card(
                            onClick = { onSelectSkill(skill.name) },
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(
                                width = if (selected) 1.5.dp else 1.dp,
                                color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline
                            ),
                            colors = CardDefaults.cardColors(
                                containerColor = if (selected) MaterialTheme.colorScheme.surfaceVariant else MaterialTheme.colorScheme.surface
                            ),
                            modifier = Modifier
                                .width(228.dp)
                                .testTag("skill_card_${skill.name}")
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = skill.category,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.secondary
                                    )
                                    ValidationPill(pass = skill.pass)
                                }
                                Text(
                                    text = skill.name,
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "${skill.descLength}c desc · ${skill.lineCount}/450 lines · ${skill.files.size} files",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }

        if (!state.showScriptsMode && activeSkill != null) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = activeSkill.name,
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.primary
                            )
                            ValidationPill(pass = activeSkill.pass)
                        }
                        Text(
                            text = activeSkill.description,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Button(
                                onClick = {
                                    if (activeFile != null) onCopy(activeFile.content, activeFile.label)
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("copy_file_button"),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp)
                            ) {
                                Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy file", modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Copy File", maxLines = 1)
                            }
                            OutlinedButton(
                                onClick = {
                                    val bundle = activeSkill.files.joinToString("\n\n---\n\n") {
                                        "### ${it.relativePath}\n\n${it.content}"
                                    }
                                    onCopy(bundle, "${activeSkill.name} bundle")
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("copy_all_button"),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp)
                            ) {
                                Icon(Icons.Rounded.AutoAwesome, contentDescription = "Copy full prompt", modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Copy All", maxLines = 1)
                            }
                        }
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                displayedFiles.forEach { file ->
                    val isSelected = !state.showEvals && file.label == activeFile?.label
                    FilterChip(
                        selected = isSelected,
                        onClick = { onSelectFile(file.label) },
                        label = { Text(file.label, style = MaterialTheme.typography.labelMedium) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.2f),
                            selectedLabelColor = MaterialTheme.colorScheme.primary
                        ),
                        modifier = Modifier.testTag("file_chip_${file.label}")
                    )
                }
                if (!state.showScriptsMode && activeSkill != null) {
                    FilterChip(
                        selected = state.showEvals,
                        onClick = { onToggleEvals(!state.showEvals) },
                        label = { Text("Trigger Evals (3+3)", style = MaterialTheme.typography.labelMedium) },
                        leadingIcon = {
                            Icon(Icons.Rounded.Science, contentDescription = "Trigger evals", modifier = Modifier.size(15.dp))
                        },
                        modifier = Modifier.testTag("trigger_evals_chip")
                    )
                }
            }
        }

        item {
            if (state.showEvals && activeSkill != null) {
                EvalViewerCard(activeSkill.eval.positive, activeSkill.eval.negative)
            } else if (activeFile != null) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(MaterialTheme.colorScheme.surfaceVariant)
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = activeFile.relativePath,
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = "${activeFile.content.lines().size} lines",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp)
                        ) {
                            Text(
                                text = activeFile.content,
                                fontFamily = JetBrainsMonoFamily,
                                fontSize = 11.5.sp,
                                lineHeight = 17.sp,
                                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.92f)
                            )
                        }
                        if (state.showScriptsMode) {
                            Button(
                                onClick = { onCopy(activeFile.content, activeFile.label) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 10.dp)
                                    .testTag("copy_script_button"),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = MaterialTheme.colorScheme.primary,
                                    contentColor = MaterialTheme.colorScheme.onPrimary
                                )
                            ) {
                                Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy script", modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Copy ${activeFile.label}")
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ValidationPill(pass: Boolean) {
    val bg = if (pass) MaterialTheme.colorScheme.tertiary.copy(alpha = 0.16f) else MaterialTheme.colorScheme.error.copy(alpha = 0.18f)
    val fg = if (pass) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.error
    Surface(color = bg, shape = RoundedCornerShape(6.dp)) {
        Row(
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(3.dp)
        ) {
            Icon(
                imageVector = if (pass) Icons.Rounded.CheckCircle else Icons.Rounded.Error,
                contentDescription = if (pass) "Validation passed" else "Validation failed",
                tint = fg,
                modifier = Modifier.size(12.dp)
            )
            Text(
                text = if (pass) "PASS" else "FAIL",
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                color = fg
            )
        }
    }
}

@Composable
private fun EvalViewerCard(positive: List<String>, negative: List<String>) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Positive Triggers (SHOULD fire)",
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.tertiary
            )
            positive.forEach { prompt ->
                Surface(
                    color = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.08f),
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "• $prompt",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(10.dp)
                    )
                }
            }
            Spacer(Modifier.height(4.dp))
            Text(
                text = "Negative Triggers (should NOT fire)",
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.error
            )
            negative.forEach { prompt ->
                Surface(
                    color = MaterialTheme.colorScheme.error.copy(alpha = 0.08f),
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "• $prompt",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(10.dp)
                    )
                }
            }
        }
    }
}
