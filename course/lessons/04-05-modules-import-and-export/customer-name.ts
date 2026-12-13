// One shared drawer: the helper lives here, tests borrow it.
export type Person = { first: string; last: string };

export function fullName({ first, last }: Person): string {
  return `${first} ${last}`;
}
