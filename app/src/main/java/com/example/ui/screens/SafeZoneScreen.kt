package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.CaptionPreset
import com.example.ui.SkillStudioUiState

@Composable
fun SafeZoneScreen(
    state: SkillStudioUiState,
    onToggleSafeZones: () -> Unit,
    onSelectPreset: (CaptionPreset) -> Unit,
    onCaptionTextChange: (String) -> Unit,
    onCaptionYChange: (Float) -> Unit
) {
    val hitsTop = state.captionYPercent < 18f
    val hitsBottom = state.captionYPercent > 73f
    val tooLong = state.captionText.length > 34
    val hasOverflow = hitsTop || hitsBottom || tooLong

    val cyan = MaterialTheme.colorScheme.primary
    val gold = MaterialTheme.colorScheme.secondary
    val danger = MaterialTheme.colorScheme.error
    val pass = MaterialTheme.colorScheme.tertiary

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        contentPadding = PaddingValues(top = 12.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        item {
            Column(modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = "9:16 Safe-Zone Simulator",
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "Reels / Shorts margins: 14% top · 22% bottom · 8% sides",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            BoxWithConstraints(
                modifier = Modifier
                    .widthIn(max = 260.dp)
                    .fillMaxWidth(0.72f)
                    .aspectRatio(9f / 16f)
                    .clip(RoundedCornerShape(26.dp))
                    .border(3.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(26.dp))
                    .background(
                        Brush.verticalGradient(
                            listOf(
                                MaterialTheme.colorScheme.surfaceVariant,
                                MaterialTheme.colorScheme.background
                            )
                        )
                    )
            ) {
                val frameHeight = maxHeight

                // Stylized hero placeholder bean-head silhouette inside the frame
                Box(
                    modifier = Modifier
                        .align(Alignment.Center)
                        .offset(y = (-28).dp)
                        .size(width = 76.dp, height = 84.dp)
                        .background(
                            Brush.radialGradient(listOf(cyan.copy(alpha = 0.85f), cyan.copy(alpha = 0.25f))),
                            RoundedCornerShape(34.dp)
                        )
                )

                if (state.showSafeZones) {
                    // Top 14% unsafe zone
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .fillMaxHeight(0.14f)
                            .align(Alignment.TopCenter)
                            .background(danger.copy(alpha = 0.20f))
                            .border(1.dp, danger.copy(alpha = 0.7f))
                            .padding(8.dp),
                        contentAlignment = Alignment.BottomStart
                    ) {
                        Text("TOP 14% UNSAFE", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurface)
                    }

                    // Bottom 22% unsafe zone
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .fillMaxHeight(0.22f)
                            .align(Alignment.BottomCenter)
                            .background(danger.copy(alpha = 0.20f))
                            .border(1.dp, danger.copy(alpha = 0.7f))
                            .padding(8.dp),
                        contentAlignment = Alignment.TopStart
                    ) {
                        Text("BOTTOM 22% UI ZONE", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurface)
                    }

                    // Side 8% zones
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.08f)
                            .fillMaxHeight(0.64f)
                            .align(Alignment.CenterStart)
                            .offset(y = frameHeight * (-0.04f))
                            .background(gold.copy(alpha = 0.14f))
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.08f)
                            .fillMaxHeight(0.64f)
                            .align(Alignment.CenterEnd)
                            .offset(y = frameHeight * (-0.04f))
                            .background(gold.copy(alpha = 0.14f))
                    )
                }

                // Live caption positioned at captionYPercent
                val words = state.captionText.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
                val annotated = buildAnnotatedString {
                    words.forEachIndexed { idx, w ->
                        val isGold = state.captionPreset == CaptionPreset.TELUGU_TANGLISH && idx == words.lastIndex
                        withStyle(
                            SpanStyle(
                                color = if (isGold) gold else MaterialTheme.colorScheme.onSurface,
                                fontWeight = FontWeight.ExtraBold
                            )
                        ) {
                            append(w)
                            if (idx < words.lastIndex) append(" ")
                        }
                    }
                }

                Surface(
                    color = if (state.captionPreset == CaptionPreset.TELUGU_TANGLISH)
                        MaterialTheme.colorScheme.background.copy(alpha = 0.88f)
                    else
                        cyan.copy(alpha = 0.22f),
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(
                        1.dp,
                        if (hasOverflow) danger else if (state.captionPreset == CaptionPreset.TELUGU_TANGLISH) gold.copy(alpha = 0.6f) else cyan
                    ),
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(horizontal = 24.dp)
                        .offset(y = frameHeight * (state.captionYPercent / 100f) - 22.dp)
                ) {
                    Text(
                        text = if (state.captionText.isBlank()) androidx.compose.ui.text.AnnotatedString("Preview caption") else annotated,
                        fontSize = 13.sp,
                        lineHeight = 16.sp,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }
        }

        item {
            Surface(
                color = if (hasOverflow) danger.copy(alpha = 0.14f) else pass.copy(alpha = 0.14f),
                border = BorderStroke(1.dp, if (hasOverflow) danger else pass),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("overflow_status_banner")
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = if (hasOverflow) Icons.Rounded.Warning else Icons.Rounded.CheckCircle,
                        contentDescription = if (hasOverflow) "Overflow warning" else "Safe margin confirmed",
                        tint = if (hasOverflow) danger else pass
                    )
                    Text(
                        text = when {
                            hitsTop -> "Unsafe: Caption collides with Top 14% header bar."
                            hitsBottom -> "Unsafe: Caption overlaps Bottom 22% Shorts/Reels UI."
                            tooLong -> "Warning: ${state.captionText.length} chars exceeds 34-char burst target."
                            else -> "Safe: Caption sits cleanly inside the 84% × 64% safe zone."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        FilterChip(
                            selected = state.showSafeZones,
                            onClick = onToggleSafeZones,
                            label = { Text(if (state.showSafeZones) "Guides ON" else "Guides OFF") },
                            leadingIcon = {
                                Icon(
                                    if (state.showSafeZones) Icons.Rounded.Visibility else Icons.Rounded.VisibilityOff,
                                    contentDescription = "Toggle safe zone overlay",
                                    modifier = Modifier.size(16.dp)
                                )
                            },
                            modifier = Modifier.testTag("safe_zone_toggle_chip")
                        )
                        CaptionPreset.entries.forEach { preset ->
                            FilterChip(
                                selected = state.captionPreset == preset,
                                onClick = { onSelectPreset(preset) },
                                label = { Text(preset.label, style = MaterialTheme.typography.labelSmall) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = gold.copy(alpha = 0.2f),
                                    selectedLabelColor = gold
                                ),
                                modifier = Modifier.testTag("caption_preset_${preset.name.lowercase()}")
                            )
                        }
                    }

                    OutlinedTextField(
                        value = state.captionText,
                        onValueChange = onCaptionTextChange,
                        label = { Text("Live Caption Text") },
                        singleLine = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("caption_text_input")
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Vertical Position", style = MaterialTheme.typography.bodySmall)
                        Text("${state.captionYPercent.toInt()}%", style = MaterialTheme.typography.labelMedium, color = cyan)
                    }
                    Slider(
                        value = state.captionYPercent,
                        onValueChange = onCaptionYChange,
                        valueRange = 8f..88f,
                        colors = SliderDefaults.colors(thumbColor = cyan, activeTrackColor = cyan),
                        modifier = Modifier.testTag("caption_y_slider")
                    )
                }
            }
        }
    }
}
