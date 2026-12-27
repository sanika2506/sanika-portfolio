import assert from 'node:assert/strict';
import { test } from 'node:test';
import { roadCastResults, routingScenarios } from '../src/project-states.js';

test('matches the three priority forwarding scenarios in the ResQMesh test', () => {
  assert.deepEqual(routingScenarios.normal.path, ['sender', 'phone', 'hospital']);
  assert.deepEqual(routingScenarios.critical.path, []);
  assert.deepEqual(routingScenarios.station.path, ['sender', 'station', 'hospital']);
  assert.equal(routingScenarios.station.stationLinked, true);
});

test('calculates the displayed RoadCast improvement and severe tier totals', () => {
  const [baseline, model] = roadCastResults.compare.rows.map(({ value }) => value);
  assert.equal((100 * (baseline - model) / baseline).toFixed(2), '4.26');
  const [severe, heavy, moderate] = roadCastResults.severe.rows.map(({ value }) => value);
  assert.equal(severe + heavy + moderate, 1908);
  assert.equal(heavy + moderate, 296);
});
