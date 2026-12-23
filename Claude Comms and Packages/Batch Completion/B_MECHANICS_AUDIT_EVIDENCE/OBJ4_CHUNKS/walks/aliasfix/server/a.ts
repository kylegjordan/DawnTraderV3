const deps = {
  fire(x: string): void {
    if (!x) throw new Error('guard');
  },
};
export const { fire } = deps;
const { fire: fire2 } = deps;
export { fire2 };
export function local(): void {
  fire2('a');
}
