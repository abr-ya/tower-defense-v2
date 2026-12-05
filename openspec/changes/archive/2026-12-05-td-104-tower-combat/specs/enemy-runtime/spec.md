# Spec Delta

## ADDED Requirements

### Requirement: Lethal damage reporting

Applying damage to an active enemy SHALL report whether that damage removed the enemy. The first lethal hit SHALL report a removal; nonlethal damage and damage to an already removed enemy SHALL not report a removal.

#### Scenario: Lethal damage reports the kill

- **WHEN** an active enemy receives damage equal to or greater than its remaining health
- **THEN** the enemy is removed and the damage result reports the kill

#### Scenario: Nonlethal damage does not report a kill

- **WHEN** an active enemy receives damage below its remaining health
- **THEN** the enemy remains active and the damage result does not report a kill

#### Scenario: Repeated damage does not report another kill

- **WHEN** an enemy is already removed and receives more damage
- **THEN** no kill is reported
