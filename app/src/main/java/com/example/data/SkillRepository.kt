package com.example.data

import android.content.Context
import org.json.JSONObject

data class SkillFileAsset(
    val relativePath: String,
    val label: String,
    val content: String
)

data class SkillEval(
    val positive: List<String>,
    val negative: List<String>
)

data class SkillItem(
    val name: String,
    val description: String,
    val descLength: Int,
    val lineCount: Int,
    val pass: Boolean,
    val category: String,
    val files: List<SkillFileAsset>,
    val eval: SkillEval
)

data class RepoSnapshot(
    val skills: List<SkillItem>,
    val scripts: List<SkillFileAsset>,
    val totalPassed: Int,
    val totalSkills: Int
)

class SkillRepository(private val context: Context) {

    fun loadRepository(): RepoSnapshot {
        val assetManager = context.assets
        val validationMap = mutableMapOf<String, Triple<Boolean, Int, Int>>()

        runCatching {
            val raw = assetManager.open("repo/validation.json").bufferedReader().use { it.readText() }
            val json = JSONObject(raw)
            val arr = json.optJSONArray("results")
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val obj = arr.getJSONObject(i)
                    validationMap[obj.getString("folder")] = Triple(
                        obj.optBoolean("pass", false),
                        obj.optInt("lines", 0),
                        obj.optInt("descLen", 0)
                    )
                }
            }
        }

        val evalMap = mutableMapOf<String, SkillEval>()
        runCatching {
            val raw = assetManager.open("repo/tests/evals.json").bufferedReader().use { it.readText() }
            val skillsObj = JSONObject(raw).optJSONObject("skills")
            if (skillsObj != null) {
                val keys = skillsObj.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    val obj = skillsObj.getJSONObject(k)
                    val posArr = obj.optJSONArray("positive")
                    val negArr = obj.optJSONArray("negative")
                    val pos = List(posArr?.length() ?: 0) { posArr!!.getString(it) }
                    val neg = List(negArr?.length() ?: 0) { negArr!!.getString(it) }
                    evalMap[k] = SkillEval(pos, neg)
                }
            }
        }

        val skillFolders = assetManager.list("repo/skills")?.sorted().orEmpty()
        val skills = skillFolders.map { folder ->
            val files = mutableListOf<SkillFileAsset>()
            collectAssetFiles("repo/skills/$folder", "skills/$folder", folder, files)
            val sortedFiles = files.sortedWith(
                compareBy<SkillFileAsset> { if (it.label == "SKILL.md") 0 else 1 }
                    .thenBy { it.label }
            )
            val skillMd = sortedFiles.firstOrNull { it.label == "SKILL.md" }?.content.orEmpty()
            val desc = Regex("^description:\\s*(.+)$", RegexOption.MULTILINE)
                .find(skillMd)?.groupValues?.get(1)?.trim().orEmpty()
            val category = Regex("^\\s*category:\\s*(.+)$", RegexOption.MULTILINE)
                .find(skillMd)?.groupValues?.get(1)?.trim()?.uppercase().orEmpty()
            val valInfo = validationMap[folder]
            val pass = valInfo?.first ?: (desc.length in 140..190 && skillMd.lines().size <= 450)
            val lines = valInfo?.second ?: skillMd.lines().size
            val descLen = valInfo?.third ?: desc.length

            SkillItem(
                name = folder,
                description = desc,
                descLength = descLen,
                lineCount = lines,
                pass = pass,
                category = category.ifBlank { "SKILL" },
                files = sortedFiles,
                eval = evalMap[folder] ?: SkillEval(emptyList(), emptyList())
            )
        }

        val scriptFiles = mutableListOf<SkillFileAsset>()
        val scriptNames = assetManager.list("repo/scripts")?.sorted().orEmpty()
        for (name in scriptNames) {
            val content = runCatching {
                assetManager.open("repo/scripts/$name").bufferedReader().use { it.readText() }
            }.getOrDefault("")
            scriptFiles.add(
                SkillFileAsset(
                    relativePath = "scripts/$name",
                    label = name,
                    content = content
                )
            )
        }

        return RepoSnapshot(
            skills = skills,
            scripts = scriptFiles,
            totalPassed = skills.count { it.pass },
            totalSkills = skills.size
        )
    }

    private fun collectAssetFiles(
        assetPath: String,
        displayPrefix: String,
        folderName: String,
        out: MutableList<SkillFileAsset>
    ) {
        val children = context.assets.list(assetPath).orEmpty()
        if (children.isEmpty()) {
            val content = runCatching {
                context.assets.open(assetPath).bufferedReader().use { it.readText() }
            }.getOrDefault("")
            val label = displayPrefix.removePrefix("skills/$folderName/")
            out.add(SkillFileAsset(displayPrefix, label, content))
        } else {
            for (child in children) {
                collectAssetFiles("$assetPath/$child", "$displayPrefix/$child", folderName, out)
            }
        }
    }
}
