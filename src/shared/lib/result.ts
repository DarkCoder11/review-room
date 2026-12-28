export interface Success<Value> {
  ok: true;
  value: Value;
}

export interface Failure<Reason> {
  ok: false;
  reason: Reason;
}

/**
 * What a step gives when it can fail in a way its caller has to handle. The
 * value can be read only after `ok` was checked.
 */
export type Result<Value, Reason> = Success<Value> | Failure<Reason>;

export const succeed = <Value>(value: Value): Success<Value> => ({
  ok: true,
  value,
});

export const fail = <Reason>(reason: Reason): Failure<Reason> => ({
  ok: false,
  reason,
});
