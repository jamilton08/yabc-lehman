/**
 * The save hub: how a markdown lesson's checkpoints and calculator blocks
 * hand their work to the lesson kit's saves (YABC.saveable).
 *
 * Every <Quiz> and <Calc> registers itself under its block id with
 * { get(), set(state) }. The lesson page asks the hub for everything at
 * once (`getAll`) when the kit saves, and hands a save's state back with
 * `setAll`. A block that hasn't mounted yet (the calculator loads its script
 * on demand) keeps its saved state in `pending` and takes it the moment it
 * registers.
 */
export function createSaveHub() {
  const parts = new Map();
  let pending = {};
  return {
    /** set by the lesson page: what to do when a block changes without logging (typing) */
    onTouch: null,
    touch() { try { this.onTouch?.(); } catch { /* ignore */ } },
    register(id, api) {
      parts.set(id, api);
      if (Object.prototype.hasOwnProperty.call(pending, id)) {
        const s = pending[id];
        delete pending[id];
        try { api.set(s); } catch (e) { console.warn('YABC save: could not restore', id, e); }
      }
      return () => { if (parts.get(id) === api) parts.delete(id); };
    },
    getAll() {
      const out = {};
      parts.forEach((api, id) => { try { out[id] = api.get(); } catch (e) { console.warn('YABC save: could not read', id, e); } });
      // a block that was restored but never mounted (shouldn't happen) keeps its work in the next save
      Object.keys(pending).forEach((id) => { if (!(id in out)) out[id] = pending[id]; });
      return out;
    },
    setAll(all) {
      pending = {};
      Object.entries(all || {}).forEach(([id, s]) => {
        const api = parts.get(id);
        if (api) { try { api.set(s); } catch (e) { console.warn('YABC save: could not restore', id, e); } }
        else pending[id] = s;
      });
    },
  };
}
