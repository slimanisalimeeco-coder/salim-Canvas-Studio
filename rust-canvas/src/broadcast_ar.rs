//! Broadcast AR & LiveLink FreeD Spidercam pipeline in Rust.
//! Models live concert AR productions (e.g., giant real-time MetaHuman performer,
//! cable-suspended Spidercam with 4 anchor towers, FreeD D1 29-byte tracking packets,
//! SMPTE timecode genlock, and Fill/Key/Holdout broadcast compositing).

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum BroadcastCompositeMode {
    ArComposite,
    FillKeyAlpha,
    HoldoutMask,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum SpidercamFlightPreset {
    ManualFreeD,
    OrbitStage,
    FlyoverCrowd,
    HeroDolly,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum PerformerCue {
    Levitate,
    Awaken,
    DropPulse,
    WingsSpread,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum StageThemePreset {
    AedenCrimson,
    CyberCyan,
    GoldenHorizon,
    ObsidianMono,
}

/// Industry-standard 29-byte FreeD D1 camera tracking state.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FreeDCameraState {
    pub camera_id: u8,
    pub pan_deg: f32,
    pub tilt_deg: f32,
    pub roll_deg: f32,
    pub pos_x_m: f32,
    pub pos_y_m: f32,
    pub pos_z_m: f32,
    pub zoom_raw: u32,
    pub focus_raw: u32,
}

impl Default for FreeDCameraState {
    fn default() -> Self {
        Self {
            camera_id: 1,
            pan_deg: 0.0,
            tilt_deg: -14.0,
            roll_deg: 0.0,
            pos_x_m: 0.0,
            pos_y_m: 6.2,
            pos_z_m: 14.5,
            zoom_raw: 4200,
            focus_raw: 1850,
        }
    }
}

impl FreeDCameraState {
    /// Encodes this camera state into an exact 29-byte FreeD D1 UDP packet with checksum.
    pub fn encode_d1_packet(&self) -> [u8; 29] {
        let mut pkt = [0u8; 29];
        pkt[0] = 0xD1;
        pkt[1] = self.camera_id;

        write_s24(&mut pkt[2..5], (self.pan_deg * 32768.0) as i32);
        write_s24(&mut pkt[5..8], (self.tilt_deg * 32768.0) as i32);
        write_s24(&mut pkt[8..11], (self.roll_deg * 32768.0) as i32);

        // FreeD positions are encoded in millimeters * 64
        write_s24(&mut pkt[11..14], (self.pos_x_m * 1000.0 * 64.0) as i32);
        write_s24(&mut pkt[14..17], (self.pos_z_m * 1000.0 * 64.0) as i32);
        write_s24(&mut pkt[17..20], (self.pos_y_m * 1000.0 * 64.0) as i32);

        write_u24(&mut pkt[20..23], self.zoom_raw);
        write_u24(&mut pkt[23..26], self.focus_raw);

        // Trailing reserved bytes 26..28 remain 0
        let sum: u32 = pkt[..28].iter().map(|b| *b as u32).sum();
        pkt[28] = (0x40_u32.wrapping_sub(sum) & 0xFF) as u8;
        pkt
    }
}

fn write_s24(dst: &mut [u8], value: i32) {
    let clamped = value.clamp(-0x0080_0000, 0x007F_FFFF) as u32;
    dst[0] = ((clamped >> 16) & 0xFF) as u8;
    dst[1] = ((clamped >> 8) & 0xFF) as u8;
    dst[2] = (clamped & 0xFF) as u8;
}

fn write_u24(dst: &mut [u8], value: u32) {
    let clamped = value.min(0x00FF_FFFF);
    dst[0] = ((clamped >> 16) & 0xFF) as u8;
    dst[1] = ((clamped >> 8) & 0xFF) as u8;
    dst[2] = (clamped & 0xFF) as u8;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SmpteTimecode {
    pub hours: u8,
    pub minutes: u8,
    pub seconds: u8,
    pub frames: u8,
    pub fps: u8,
}

impl SmpteTimecode {
    pub fn from_seconds(elapsed_sec: f64, fps: u8) -> Self {
        let rate = fps.max(1) as f64;
        let total_frames = (elapsed_sec.max(0.0) * rate).floor() as u64;
        let f = (total_frames % fps.max(1) as u64) as u8;
        let total_secs = total_frames / fps.max(1) as u64;
        let s = (total_secs % 60) as u8;
        let total_mins = total_secs / 60;
        let m = (total_mins % 60) as u8;
        let h = ((total_mins / 60) % 24) as u8;
        Self {
            hours: h,
            minutes: m,
            seconds: s,
            frames: f,
            fps,
        }
    }

    pub fn format(&self) -> String {
        format!(
            "{:02}:{:02}:{:02}:{:02}",
            self.hours, self.minutes, self.seconds, self.frames
        )
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SpidercamRig {
    pub anchors: [[f32; 3]; 4],
    pub flight_preset: SpidercamFlightPreset,
    pub flight_speed: f32,
    pub camera: FreeDCameraState,
}

impl Default for SpidercamRig {
    fn default() -> Self {
        Self {
            anchors: [
                [-11.0, 10.5, -6.5],
                [11.0, 10.5, -6.5],
                [11.0, 10.5, 11.5],
                [-11.0, 10.5, 11.5],
            ],
            flight_preset: SpidercamFlightPreset::OrbitStage,
            flight_speed: 1.0,
            camera: FreeDCameraState::default(),
        }
    }
}

impl SpidercamRig {
    pub fn sample_flight(&mut self, elapsed_sec: f32) {
        let t = elapsed_sec * self.flight_speed * 0.42;
        match self.flight_preset {
            SpidercamFlightPreset::ManualFreeD => {}
            SpidercamFlightPreset::OrbitStage => {
                self.camera.pos_x_m = (t.sin()) * 9.5;
                self.camera.pos_z_m = 5.5 + (t.cos()) * 6.5;
                self.camera.pos_y_m = 5.2 + (t * 1.4).sin() * 1.5;
            }
            SpidercamFlightPreset::FlyoverCrowd => {
                self.camera.pos_x_m = (t * 0.8).sin() * 7.8;
                self.camera.pos_z_m = 10.5 - ((t * 0.5).cos() * 0.5 + 0.5) * 9.0;
                self.camera.pos_y_m = 6.8 + (t * 1.2).cos() * 1.2;
            }
            SpidercamFlightPreset::HeroDolly => {
                self.camera.pos_x_m = (t * 0.5).sin() * 2.2;
                self.camera.pos_z_m = 9.0 + (t * 0.7).cos() * 4.5;
                self.camera.pos_y_m = 2.8 + (t * 0.7).sin() * 1.6;
            }
        }
        if self.flight_preset != SpidercamFlightPreset::ManualFreeD {
            let target_y = 3.2_f32;
            let dx = -self.camera.pos_x_m;
            let dy = target_y - self.camera.pos_y_m;
            let dz = -self.camera.pos_z_m;
            self.camera.pan_deg = dx.atan2(-dz).to_degrees();
            let horiz = (dx * dx + dz * dz).sqrt().max(0.001);
            self.camera.tilt_deg = dy.atan2(horiz).to_degrees();
            self.camera.roll_deg = (t * 0.5).sin() * 1.8;
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BroadcastArSession {
    pub composite_mode: BroadcastCompositeMode,
    pub performer_cue: PerformerCue,
    pub stage_theme: StageThemePreset,
    pub bpm: u16,
    pub performer_scale: f32,
    pub emission_intensity: f32,
    pub spidercam: SpidercamRig,
    pub timecode_fps: u8,
}

impl Default for BroadcastArSession {
    fn default() -> Self {
        Self {
            composite_mode: BroadcastCompositeMode::ArComposite,
            performer_cue: PerformerCue::Levitate,
            stage_theme: StageThemePreset::CyberCyan,
            bpm: 124,
            performer_scale: 1.35,
            emission_intensity: 1.8,
            spidercam: SpidercamRig::default(),
            timecode_fps: 60,
        }
    }
}
