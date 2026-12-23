package com.example.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Replay
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.MOTION_PERSONALITIES
import com.example.ui.MotionPersonality
import com.example.ui.SkillStudioUiState
import com.example.ui.SkillStudioViewModel
import com.example.ui.theme.JetBrainsMonoFamily
import com.example.ui.theme.VioletShadow

@Composable
fun MotionLabScreen(
    state: SkillStudioUiState,
    onSelectPersonality: (MotionPersonality) -> Unit,
    onOmegaChange: (Float) -> Unit,
    onZetaChange: (Float) -> Unit,
    onReplay: () -> Unit,
    onCopy: (String, String) -> Unit
) {
    val activePreset = MOTION_PERSONALITIES.firstOrNull { it.id == state.selectedPersonalityId }
        ?: MOTION_PERSONALITIES.first()
    val clock = remember { Animatable(0f) }

    LaunchedEffect(state.replayTrigger, state.omega, state.zeta) {
        clock.snapTo(0f)
        clock.animateTo(
            targetValue = 1.3f,
            animationSpec = tween(durationMillis = 1300, easing = LinearEasing)
        )
    }

    val cyan = MaterialTheme.colorScheme.primary
    val gold = MaterialTheme.colorScheme.secondary
    val outline = MaterialTheme.colorScheme.outline
    val surface = MaterialTheme.colorScheme.surface
    val bg = MaterialTheme.colorScheme.background

    val snippet = """
        // ${activePreset.label} (deterministic closed-form spring)
        const omega = ${"%.0f".format(state.omega)}, zeta = ${"%.2f".format(state.zeta)};
        const y = springAt(t, { omega, zeta });
        // CSS: ${activePreset.bezier}
        gsap.fromTo("#hero", { y: 72 }, { y: 0, duration: 0.42, ease: "${activePreset.gsapEase}" });
    """.trimIndent()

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
                        text = "Motion & Easing Lab",
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "Analytical 2nd-order spring · zero drift on seekTo(t)",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Button(
                    onClick = onReplay,
                    modifier = Modifier.testTag("replay_motion_button")
                ) {
                    Icon(Icons.Rounded.Replay, contentDescription = "Replay spring", modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Replay")
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    MOTION_PERSONALITIES.take(2).forEach { preset ->
                        FilterChip(
                            selected = state.selectedPersonalityId == preset.id,
                            onClick = { onSelectPersonality(preset) },
                            label = { Text(preset.label, maxLines = 1) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = cyan.copy(alpha = 0.2f),
                                selectedLabelColor = cyan
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .testTag("personality_${preset.id}")
                        )
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    MOTION_PERSONALITIES.drop(2).forEach { preset ->
                        FilterChip(
                            selected = state.selectedPersonalityId == preset.id,
                            onClick = { onSelectPersonality(preset) },
                            label = { Text(preset.label, maxLines = 1) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = cyan.copy(alpha = 0.2f),
                                selectedLabelColor = cyan
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .testTag("personality_${preset.id}")
                        )
                    }
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = surface),
                border = BorderStroke(1.dp, outline),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = "Response Curve (Target = 1.0)",
                        style = MaterialTheme.typography.titleSmall,
                        color = cyan
                    )
                    Canvas(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(170.dp)
                            .background(bg, RoundedCornerShape(12.dp))
                    ) {
                        val pad = 20.dp.toPx()
                        val w = size.width - pad * 2
                        val baseY = size.height - 28.dp.toPx()
                        val targetY = 44.dp.toPx()
                        val span = baseY - targetY

                        drawLine(
                            color = outline,
                            start = Offset(pad, baseY),
                            end = Offset(size.width - pad, baseY),
                            strokeWidth = 2f
                        )
                        drawLine(
                            color = gold.copy(alpha = 0.55f),
                            start = Offset(pad, targetY),
                            end = Offset(size.width - pad, targetY),
                            strokeWidth = 2f,
                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 8f))
                        )

                        val path = Path()
                        val samples = 72
                        for (i in 0..samples) {
                            val u = i / samples.toFloat()
                            val x = pad + u * w
                            val valY = SkillStudioViewModel.springAt(u * 1.3f, state.omega, state.zeta)
                            val y = baseY - valY * span
                            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
                        }
                        drawPath(path = path, color = cyan, style = Stroke(width = 5f))

                        val curU = (clock.value / 1.3f).coerceIn(0f, 1f)
                        val curVal = SkillStudioViewModel.springAt(clock.value, state.omega, state.zeta)
                        drawCircle(
                            color = gold,
                            radius = 9f,
                            center = Offset(pad + curU * w, baseY - curVal * span)
                        )
                    }

                    Text(
                        text = "Live Squash & Contact Shadow Preview",
                        style = MaterialTheme.typography.titleSmall,
                        color = gold
                    )
                    Canvas(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(100.dp)
                            .background(bg, RoundedCornerShape(12.dp))
                    ) {
                        val disp = SkillStudioViewModel.springAt(clock.value, state.omega, state.zeta)
                        val dt = 0.016f
                        val nextDisp = SkillStudioViewModel.springAt(clock.value + dt, state.omega, state.zeta)
                        val vel = ((nextDisp - disp) / dt).coerceIn(-6f, 6f)
                        val sx = (1f + vel * 0.055f).coerceIn(0.82f, 1.24f)
                        val sy = 1f / sx

                        val boxBase = 48.dp.toPx()
                        val startX = 22.dp.toPx()
                        val endX = size.width - boxBase - 26.dp.toPx()
                        val x = startX + disp * (endX - startX)
                        val centerY = size.height * 0.50f
                        val w = boxBase * sx
                        val h = boxBase * sy

                        drawOval(
                            color = VioletShadow.copy(alpha = 0.65f),
                            topLeft = Offset(x + boxBase * 0.1f, size.height - 20.dp.toPx()),
                            size = Size(w * 0.85f, 10.dp.toPx())
                        )
                        drawRoundRect(
                            brush = Brush.linearGradient(listOf(cyan, gold)),
                            topLeft = Offset(x + (boxBase - w) / 2f, centerY - h / 2f),
                            size = Size(w, h),
                            cornerRadius = CornerRadius(14.dp.toPx(), 14.dp.toPx())
                        )
                    }
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = surface),
                border = BorderStroke(1.dp, outline),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Natural Frequency (ω)", style = MaterialTheme.typography.bodySmall)
                        Text("${"%.0f".format(state.omega)} rad/s", style = MaterialTheme.typography.labelMedium, color = cyan)
                    }
                    Slider(
                        value = state.omega,
                        onValueChange = onOmegaChange,
                        valueRange = 6f..34f,
                        colors = SliderDefaults.colors(thumbColor = cyan, activeTrackColor = cyan),
                        modifier = Modifier.testTag("omega_slider")
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Damping Ratio (ζ)", style = MaterialTheme.typography.bodySmall)
                        Text(
                            text = "${"%.2f".format(state.zeta)} ${if (state.zeta < 0.99f) "(overshoot)" else "(no bounce)"}",
                            style = MaterialTheme.typography.labelMedium,
                            color = gold
                        )
                    }
                    Slider(
                        value = state.zeta,
                        onValueChange = onZetaChange,
                        valueRange = 0.25f..1.30f,
                        colors = SliderDefaults.colors(thumbColor = gold, activeTrackColor = gold),
                        modifier = Modifier.testTag("zeta_slider")
                    )
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = surface),
                border = BorderStroke(1.dp, outline),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(bg, RoundedCornerShape(10.dp))
                            .padding(12.dp)
                    ) {
                        Text(
                            text = snippet,
                            fontFamily = JetBrainsMonoFamily,
                            fontSize = 11.5.sp,
                            lineHeight = 16.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    OutlinedButton(
                        onClick = { onCopy(snippet, "GSAP spring snippet") },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("copy_spring_snippet_button")
                    ) {
                        Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy JS/GSAP snippet", modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Copy GSAP / JS Snippet")
                    }
                }
            }
        }
    }
}
