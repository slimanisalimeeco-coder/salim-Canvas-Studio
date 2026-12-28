use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ProviderKind {
    NvidiaNim,
    GeminiInteractions,
    VideoSequenceBridge,
    LocalComfyUi,
    MeshReconstructor,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum NvidiaModelId {
    DeepSeekV41Flash,
    DeepSeekV4Flash,
    DeepSeekV4Pro,
    DeepSeekR1Qwen32B,
    Qwen35_397B,
    Qwen4_35B,
    Qwen3Coder480B,
    Qwen25Coder32B,
    NemotronSuper49B,
}

impl NvidiaModelId {
    pub fn as_slug(&self) -> &'static str {
        match self {
            Self::DeepSeekV41Flash => "deepseek-ai/deepseek-v4.1-flash",
            Self::DeepSeekV4Flash => "deepseek-ai/deepseek-v4-flash",
            Self::DeepSeekV4Pro => "deepseek-ai/deepseek-v4-pro",
            Self::DeepSeekR1Qwen32B => "deepseek-ai/deepseek-r1-distill-qwen-32b",
            Self::Qwen35_397B => "qwen/qwen3.5-397b-a17b",
            Self::Qwen4_35B => "qwen/qwen4-35b-a3b",
            Self::Qwen3Coder480B => "qwen/qwen3-coder-480b-a35b-instruct",
            Self::Qwen25Coder32B => "qwen/qwen2.5-coder-32b-instruct",
            Self::NemotronSuper49B => "nvidia/llama-3.3-nemotron-super-49b-v1",
        }
    }

    pub fn default_failover_chain() -> Vec<Self> {
        vec![
            Self::DeepSeekV41Flash,
            Self::Qwen35_397B,
            Self::Qwen4_35B,
            Self::DeepSeekV4Flash,
            Self::DeepSeekV4Pro,
            Self::Qwen25Coder32B,
            Self::NemotronSuper49B,
            Self::Qwen3Coder480B,
            Self::DeepSeekR1Qwen32B,
        ]
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ProviderConfig {
    pub active: ProviderKind,
    pub auto_failover: bool,
    pub gemini_endpoint: String,
    pub nvidia_nim_endpoint: String,
    pub active_nvidia_model: NvidiaModelId,
    pub fallback_models: Vec<NvidiaModelId>,
    pub video_bridge_url: String,
    pub local_comfy_url: String,
    pub mesh_pipeline_url: String,
}

impl Default for ProviderConfig {
    fn default() -> Self {
        Self {
            active: ProviderKind::NvidiaNim,
            auto_failover: true,
            gemini_endpoint: "https://generativelanguage.googleapis.com/v1beta/interactions".into(),
            nvidia_nim_endpoint: "https://integrate.api.nvidia.com/v1/chat/completions".into(),
            active_nvidia_model: NvidiaModelId::DeepSeekV41Flash,
            fallback_models: NvidiaModelId::default_failover_chain(),
            video_bridge_url: "http://127.0.0.1:9005/generate-video".into(),
            local_comfy_url: "http://127.0.0.1:8188".into(),
            mesh_pipeline_url: "http://127.0.0.1:9004/reconstruct".into(),
        }
    }
}

pub struct ProviderRouter {
    config: ProviderConfig,
}

impl ProviderRouter {
    pub fn new(config: ProviderConfig) -> Self {
        Self { config }
    }

    pub fn active_endpoint(&self) -> &str {
        match self.config.active {
            ProviderKind::NvidiaNim => &self.config.nvidia_nim_endpoint,
            ProviderKind::GeminiInteractions => &self.config.gemini_endpoint,
            ProviderKind::VideoSequenceBridge => &self.config.video_bridge_url,
            ProviderKind::LocalComfyUi => &self.config.local_comfy_url,
            ProviderKind::MeshReconstructor => &self.config.mesh_pipeline_url,
        }
    }

    pub fn active_model_slug(&self) -> &str {
        match self.config.active {
            ProviderKind::GeminiInteractions => "gemini-helium",
            _ => self.config.active_nvidia_model.as_slug(),
        }
    }

    pub fn failover_slugs(&self) -> Vec<&'static str> {
        self.config
            .fallback_models
            .iter()
            .map(NvidiaModelId::as_slug)
            .collect()
    }

    pub fn format_system_prompt(base_prompt: &str, system_instruction: &str) -> String {
        if system_instruction.trim().is_empty() {
            base_prompt.to_string()
        } else {
            format!("{base_prompt}\n\nConstraints: {system_instruction}")
        }
    }
}
