from dataclasses import dataclass


@dataclass
class LanguageConfig:
    jdoodle_language: str
    jdoodle_version_index: str


LANGUAGE_CONFIGS: dict[str, LanguageConfig] = {
    "python": LanguageConfig(jdoodle_language="python3", jdoodle_version_index="4"),
    "cpp": LanguageConfig(jdoodle_language="cpp17", jdoodle_version_index="1"),
    "javascript": LanguageConfig(jdoodle_language="nodejs", jdoodle_version_index="4"),
    "java": LanguageConfig(jdoodle_language="java", jdoodle_version_index="4"),
}


def get_language_config(language: str) -> LanguageConfig | None:
    return LANGUAGE_CONFIGS.get(language)