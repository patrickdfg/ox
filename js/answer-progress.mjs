// Ignore two consecutive missed questions only when the student was present.
// Keep historical rosters so reconnecting or refreshing does not reset this rule.
export function answerProgress(players, game, questionIndex) {
  const answered = index => player => player.ids.some(id => game.answers?.[index]?.[id]);
  const wasPresent = index => player => player.ids.some(id => game.questionPlayers?.[index]?.[id] === true);
  const waiting = players.filter(player => answered(questionIndex)(player) || questionIndex < 2 ||
    ![questionIndex - 2, questionIndex - 1].every(index => wasPresent(index)(player) && !answered(index)(player)));
  const submitted = waiting.filter(answered(questionIndex)).length;
  return { submitted, waiting: waiting.length, skipped: players.length - waiting.length,
    complete: waiting.length > 0 && submitted === waiting.length };
}
