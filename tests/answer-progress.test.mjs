import test from 'node:test';
import assert from 'node:assert/strict';
import { answerProgress } from '../js/answer-progress.mjs';
const players = [{ ids: ['a'] }, { ids: ['b'] }];
const roster = { a: true, b: true };
const answer = { a: 0, t: 100 };
const game = () => ({ questionPlayers: { 0: roster, 1: roster }, answers: { 0: { a: answer }, 1: { a: answer }, 2: { a: answer } } });
test('two consecutive misses stop blocking from question three, including after refresh', () => {
  const state = game();
  assert.equal(answerProgress(players, state, 0).complete, false);
  assert.equal(answerProgress(players, state, 1).complete, false);
  assert.deepEqual(answerProgress(players, JSON.parse(JSON.stringify(state)), 2), { submitted: 1, waiting: 1, skipped: 1, complete: true });
});
test('a returning student participates immediately and is awaited on the next question', () => {
  const state = game();
  state.answers[2].b = answer;
  assert.equal(answerProgress(players, state, 2).skipped, 0);
  state.questionPlayers[2] = roster;
  state.answers[3] = { a: answer };
  assert.equal(answerProgress(players, state, 3).complete, false);
});
test('nonconsecutive misses, late arrivals and legacy sessions do not exclude students', () => {
  const state = game();
  state.answers[0].b = answer;
  assert.equal(answerProgress(players, state, 2).complete, false);
  delete state.answers[0].b;
  state.questionPlayers[0] = { a: true };
  assert.equal(answerProgress(players, state, 2).complete, false);
  delete state.questionPlayers;
  assert.equal(answerProgress(players, state, 2).complete, false);
});
test('all inactive students, empty rooms and duplicate nicknames are handled safely', () => {
  const state = game();
  state.answers = {};
  assert.equal(answerProgress(players, state, 2).complete, false);
  assert.equal(answerProgress([], state, 2).complete, false);
  state.answers = { 1: { a2: answer }, 2: { b: answer } };
  assert.equal(answerProgress([{ ids: ['a', 'a2'] }, players[1]], state, 2).complete, false);
});
