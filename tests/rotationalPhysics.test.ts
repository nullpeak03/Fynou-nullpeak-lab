import assert from "node:assert/strict";
import test from "node:test";
import {
  angularAcceleration,
  angularAccelerationFromChange,
  angularDisplacementAtTime,
  angularMomentum,
  angularVelocityAtTime,
  averageRotationalPower,
  centripetalAcceleration,
  linearVelocity,
  radiusOfGyration,
  rotationalKineticEnergy,
  rotationalWork,
  rodMomentOfInertia,
  skaterState,
  tangentialAcceleration,
  torqueFromAngularVelocityChange,
} from "../src/lib/rotationalPhysics";

function approximately(actual: number, expected: number, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} should be close to ${expected}`);
}

test("circular kinematics preserves the speed and acceleration relationships", () => {
  assert.equal(linearVelocity(0.5, 4), 2);
  assert.equal(centripetalAcceleration(0.5, 4), 8);
  assert.equal(linearVelocity(0.5, -4), -2);
  assert.equal(centripetalAcceleration(0.5, -4), 8);
});

test("rotational energy is non-negative and quadratic in angular speed", () => {
  assert.equal(rotationalKineticEnergy(1.7, 5), 21.25);
  assert.equal(rotationalKineticEnergy(1.7, -5), 21.25);
  assert.equal(rotationalKineticEnergy(1.7, 10), 4 * rotationalKineticEnergy(1.7, 5));
});

test("radius of gyration and thin-rod inertias use the standard definitions", () => {
  approximately(radiusOfGyration(1.69, 3), Math.sqrt(1.69 / 3));
  assert.equal(rodMomentOfInertia(3, 1.3, "centre"), 0.4225);
  assert.equal(rodMomentOfInertia(3, 1.3, "end"), 1.69);
});

test("torque determines angular and tangential acceleration", () => {
  const alpha = angularAcceleration(12, 1);
  assert.equal(alpha, 12);
  approximately(tangentialAcceleration(alpha, 1.2), 14.4);
  assert.equal(angularAcceleration(12, 2), alpha / 2);
});

test("rotational work and average power convert degrees to radians at the caller", () => {
  const work = rotationalWork(1270, 2 * Math.PI);
  approximately(work, 1270 * 2 * Math.PI);
  approximately(averageRotationalPower(work, 1), work);
  approximately(averageRotationalPower(work, 2), work / 2);
});

test("angular momentum retains the direction of angular velocity", () => {
  assert.equal(angularMomentum(3, 4), 12);
  assert.equal(angularMomentum(3, -4), -12);
});

test("constant torque gives consistent angular acceleration, speed, displacement, and torque", () => {
  const alpha = angularAccelerationFromChange(4, 8, 2);
  assert.equal(alpha, 2);
  assert.equal(angularVelocityAtTime(4, alpha, 2), 8);
  assert.equal(angularDisplacementAtTime(4, alpha, 2), 12);
  assert.equal(torqueFromAngularVelocityChange(3, 4, 8, 2), 6);
  assert.equal(torqueFromAngularVelocityChange(3, 8, 4, 2), -6);
});

test("the skater model conserves angular momentum as the weights move", () => {
  const initial = skaterState(2, 0.7, 4);
  const pulledIn = skaterState(2, 0.2, 4);
  assert.equal(initial.angularVelocity, 4);
  assert.equal(initial.angularMomentum, pulledIn.angularMomentum);
  assert.ok(pulledIn.inertia < initial.inertia);
  assert.ok(pulledIn.angularVelocity > initial.angularVelocity);
});
