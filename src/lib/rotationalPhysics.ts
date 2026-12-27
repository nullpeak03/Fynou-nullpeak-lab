export const SKATER_BODY_INERTIA = 1.2;
export const SKATER_REFERENCE_RADIUS = 0.7;

export function linearVelocity(radius: number, angularVelocity: number) {
  return radius * angularVelocity;
}

export function centripetalAcceleration(radius: number, angularVelocity: number) {
  return radius * angularVelocity ** 2;
}

export function rotationalKineticEnergy(inertia: number, angularVelocity: number) {
  return 0.5 * inertia * angularVelocity ** 2;
}

export function radiusOfGyration(inertia: number, mass: number) {
  return Math.sqrt(inertia / mass);
}

export function rodMomentOfInertia(mass: number, length: number, axis: "centre" | "end") {
  return mass * length ** 2 * (axis === "end" ? 1 / 3 : 1 / 12);
}

export function angularAcceleration(torque: number, inertia: number) {
  return torque / inertia;
}

export function tangentialAcceleration(alpha: number, radius: number) {
  return alpha * radius;
}

export function angularMomentum(inertia: number, angularVelocity: number) {
  return inertia * angularVelocity;
}

export function rotationalWork(torque: number, angleRadians: number) {
  return torque * angleRadians;
}

export function averageRotationalPower(work: number, elapsedTime: number) {
  return work / elapsedTime;
}

export function angularAccelerationFromChange(initial: number, final: number, elapsedTime: number) {
  return (final - initial) / elapsedTime;
}

export function torqueFromAngularVelocityChange(
  inertia: number,
  initial: number,
  final: number,
  elapsedTime: number,
) {
  return inertia * angularAccelerationFromChange(initial, final, elapsedTime);
}

export function angularVelocityAtTime(initial: number, alpha: number, elapsedTime: number) {
  return initial + alpha * elapsedTime;
}

export function angularDisplacementAtTime(initial: number, alpha: number, elapsedTime: number) {
  return initial * elapsedTime + 0.5 * alpha * elapsedTime ** 2;
}

export function skaterState(massPerWeight: number, distance: number, initialAngularVelocity: number) {
  const initialInertia = SKATER_BODY_INERTIA + 2 * massPerWeight * SKATER_REFERENCE_RADIUS ** 2;
  const inertia = SKATER_BODY_INERTIA + 2 * massPerWeight * distance ** 2;
  const angularMomentum = initialInertia * initialAngularVelocity;
  return {
    inertia,
    angularMomentum,
    angularVelocity: angularMomentum / inertia,
  };
}
