import { card, input, btnPrimary } from "@/lib/ui";

export type Field = { name: string; label: string; type?: string; required?: boolean; textarea?: boolean; options?: string[] };

// Static form: inputs are disabled until the backend phase that powers it is delivered.
export function FormCard({ fields, submit, note }: { fields: Field[]; submit: string; note: string }) {
  return (
    <form className={`${card} space-y-4`} aria-describedby="form-note">
      <p id="form-note" role="note" className="rounded-xl bg-warning/10 px-3 py-2 text-sm">{note}</p>
      <fieldset disabled className="space-y-4">
        {fields.map((f) => (
          <div key={f.name} className="space-y-1.5">
            <label htmlFor={f.name} className="text-sm font-medium">{f.label}{f.required ? "" : " (optional)"}</label>
            {f.textarea ? <textarea id={f.name} name={f.name} rows={4} className={input} />
              : f.options ? <select id={f.name} name={f.name} className={input}><option value="">Select...</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
              : <input id={f.name} name={f.name} type={f.type ?? "text"} required={f.required} className={input} />}
          </div>
        ))}
        <button type="submit" className={`${btnPrimary} w-full`}>{submit}</button>
      </fieldset>
    </form>
  );
}
