use serde::{Deserialize, Serialize};

/// Supported cartoon multiplayer party-game archetypes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PartyGenre {
    /// Fall Guys–style pastel obstacle course race with sweepers and bouncy bumpers.
    FallObstacle,
    /// Smash Karts–style walled kart arena with boost pads, mystery crates, and rockets.
    KartArena,
    /// Among Us–style social deduction deck with crew tasks, emergency meetings, and voting.
    SocialDeduction,
    /// Super Animal Royale–style top-down/3/4 cartoon battle royale with shrinking storm ring.
    AnimalRoyale,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PartyHazardKind {
    SweeperBeam,
    BumperPad,
    BoostPad,
    MysteryCrate,
    TaskTerminal,
    CoverTree,
    HealthCrate,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PartyHazard {
    pub id: String,
    pub kind: PartyHazardKind,
    pub position: [f32; 3],
    pub radius: f32,
    pub active: bool,
    pub cooldown_sec: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PartyActor {
    pub id: String,
    pub name: String,
    pub color_hex: String,
    pub position: [f32; 3],
    pub velocity: [f32; 3],
    pub yaw: f32,
    pub hp: f32,
    pub shield: f32,
    pub score: u32,
    pub tasks_done: u32,
    pub alive: bool,
    pub is_player: bool,
    pub is_imposter: bool,
    pub has_weapon: bool,
    pub dash_cooldown: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PartyMatchState {
    pub genre: PartyGenre,
    pub round_time_sec: f32,
    pub storm_radius: f32,
    pub total_tasks_required: u32,
    pub tasks_completed: u32,
    pub actors: Vec<PartyActor>,
    pub hazards: Vec<PartyHazard>,
    pub winner: Option<String>,
}

/// Core deterministic simulation solver mirroring the browser 3D studio.
pub struct PartyGameEngine {
    pub state: PartyMatchState,
}

impl PartyGameEngine {
    pub fn new(genre: PartyGenre, bot_count: usize) -> Self {
        let palette = [
            "#38bdf8", "#f43f5e", "#fbbf24", "#34d399", "#a855f7", "#fb923c", "#f472b6", "#22d3ee",
        ];
        let mut actors = Vec::with_capacity(bot_count + 1);
        actors.push(PartyActor {
            id: "player".into(),
            name: "You".into(),
            color_hex: palette[0].into(),
            position: [0.0, 0.0, 5.5],
            velocity: [0.0, 0.0, 0.0],
            yaw: 0.0,
            hp: 100.0,
            shield: if genre == PartyGenre::AnimalRoyale { 40.0 } else { 0.0 },
            score: 0,
            tasks_done: 0,
            alive: true,
            is_player: true,
            is_imposter: false,
            has_weapon: genre == PartyGenre::AnimalRoyale,
            dash_cooldown: 0.0,
        });

        for i in 0..bot_count {
            let angle = (i as f32 / bot_count.max(1) as f32) * std::f32::consts::TAU;
            let dist = if genre == PartyGenre::FallObstacle { 2.2 } else { 5.8 };
            actors.push(PartyActor {
                id: format!("bot-{}", i + 1),
                name: format!("Bean {}", i + 1),
                color_hex: palette[(i + 1) % palette.len()].into(),
                position: [angle.cos() * dist, 0.0, angle.sin() * dist],
                velocity: [0.0, 0.0, 0.0],
                yaw: -angle,
                hp: 100.0,
                shield: if genre == PartyGenre::AnimalRoyale { 25.0 } else { 0.0 },
                score: 0,
                tasks_done: 0,
                alive: true,
                is_player: false,
                is_imposter: genre == PartyGenre::SocialDeduction && i == 0,
                has_weapon: genre == PartyGenre::AnimalRoyale,
                dash_cooldown: 0.0,
            });
        }

        let hazards = match genre {
            PartyGenre::FallObstacle => vec![
                PartyHazard { id: "sw-1".into(), kind: PartyHazardKind::SweeperBeam, position: [0.0, 0.6, 2.0], radius: 3.4, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "bm-1".into(), kind: PartyHazardKind::BumperPad, position: [-2.6, 0.5, -2.5], radius: 1.25, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "bm-2".into(), kind: PartyHazardKind::BumperPad, position: [2.6, 0.5, -2.5], radius: 1.25, active: true, cooldown_sec: 0.0 },
            ],
            PartyGenre::KartArena => vec![
                PartyHazard { id: "bs-1".into(), kind: PartyHazardKind::BoostPad, position: [-4.5, 0.05, 0.0], radius: 1.3, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "bs-2".into(), kind: PartyHazardKind::BoostPad, position: [4.5, 0.05, 0.0], radius: 1.3, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "mc-1".into(), kind: PartyHazardKind::MysteryCrate, position: [0.0, 0.55, 0.0], radius: 0.9, active: true, cooldown_sec: 0.0 },
            ],
            PartyGenre::SocialDeduction => vec![
                PartyHazard { id: "tk-1".into(), kind: PartyHazardKind::TaskTerminal, position: [-5.5, 0.6, -4.0], radius: 1.3, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "tk-2".into(), kind: PartyHazardKind::TaskTerminal, position: [5.5, 0.6, -4.0], radius: 1.3, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "tk-3".into(), kind: PartyHazardKind::TaskTerminal, position: [0.0, 0.6, 5.2], radius: 1.3, active: true, cooldown_sec: 0.0 },
            ],
            PartyGenre::AnimalRoyale => vec![
                PartyHazard { id: "hc-1".into(), kind: PartyHazardKind::HealthCrate, position: [-3.0, 0.4, 2.0], radius: 0.9, active: true, cooldown_sec: 0.0 },
                PartyHazard { id: "tr-1".into(), kind: PartyHazardKind::CoverTree, position: [3.2, 0.0, -2.5], radius: 1.1, active: true, cooldown_sec: 0.0 },
            ],
        };

        Self {
            state: PartyMatchState {
                genre,
                round_time_sec: 0.0,
                storm_radius: 13.5,
                total_tasks_required: 5,
                tasks_completed: 0,
                actors,
                hazards,
                winner: None,
            },
        }
    }

    pub fn step(&mut self, dt: f32) {
        if self.state.winner.is_some() {
            return;
        }
        self.state.round_time_sec += dt;

        for h in &mut self.state.hazards {
            if h.cooldown_sec > 0.0 {
                h.cooldown_sec = (h.cooldown_sec - dt).max(0.0);
                if h.cooldown_sec == 0.0 {
                    h.active = true;
                }
            }
        }

        match self.state.genre {
            PartyGenre::AnimalRoyale => {
                self.state.storm_radius = (self.state.storm_radius - dt * 0.22).max(2.6);
                let storm_r = self.state.storm_radius;
                for a in &mut self.state.actors {
                    if !a.alive {
                        continue;
                    }
                    let dist = (a.position[0].powi(2) + a.position[2].powi(2)).sqrt();
                    if dist > storm_r {
                        a.hp -= 12.0 * dt;
                        if a.hp <= 0.0 {
                            a.hp = 0.0;
                            a.alive = false;
                        }
                    }
                }
                let alive: Vec<_> = self.state.actors.iter().filter(|a| a.alive).collect();
                if alive.len() == 1 {
                    self.state.winner = Some(alive[0].name.clone());
                }
            }
            PartyGenre::SocialDeduction => {
                if self.state.tasks_completed >= self.state.total_tasks_required {
                    self.state.winner = Some("Crewmates".into());
                }
            }
            PartyGenre::FallObstacle => {
                for a in &self.state.actors {
                    if a.position[2] <= -9.0 {
                        self.state.winner = Some(a.name.clone());
                        break;
                    }
                }
            }
            PartyGenre::KartArena => {
                if let Some(champ) = self.state.actors.iter().find(|a| a.score >= 5) {
                    self.state.winner = Some(champ.name.clone());
                }
            }
        }
    }

    pub fn cast_vote(&mut self, suspect_id: &str) -> Option<String> {
        let idx = self.state.actors.iter().position(|a| a.id == suspect_id && a.alive)?;
        self.state.actors[idx].alive = false;
        let name = self.state.actors[idx].name.clone();
        if self.state.actors[idx].is_imposter {
            self.state.winner = Some("Crewmates (Imposter Ejected!)".into());
        }
        Some(name)
    }
}
