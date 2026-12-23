package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

private val SkillStudioColorScheme = darkColorScheme(
    primary = SignalCyan,
    onPrimary = StudioBg,
    primaryContainer = StudioSurfaceHigh,
    onPrimaryContainer = SignalCyan,
    secondary = HighlightGold,
    onSecondary = StudioBg,
    tertiary = EmeraldPass,
    background = StudioBg,
    onBackground = StudioText,
    surface = StudioSurface,
    onSurface = StudioText,
    surfaceVariant = StudioSurfaceHigh,
    onSurfaceVariant = StudioMuted,
    outline = StudioOutline,
    error = RoseDanger,
    onError = StudioText
)

private val StudioShapes = Shapes(
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(20.dp)
)

@Composable
fun SkillStudioTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = SkillStudioColorScheme,
        typography = StudioTypography,
        shapes = StudioShapes,
        content = content
    )
}
