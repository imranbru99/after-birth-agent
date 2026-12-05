"use client";

import { useActionState } from "react";
import { changePassword, saveCountFrom, updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveLog } from "@/server/log-actions";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

type PersonOption = { id: string; name: string; email: string };

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a ledger"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label className="hp">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={3} maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Storing…" : "Store message"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnDay,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnDay: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnDay" defaultChecked={notifyOnDay} />
        <span>Notice me when a day number is filed or changes.</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function CountFromForm({
  countFrom,
  userId,
  returnTo,
}: {
  countFrom: string;
  userId?: string;
  returnTo?: string;
}) {
  const [state, action, pending] = useActionState(saveCountFrom, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {userId ? <input type="hidden" name="userId" value={userId} /> : null}
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <label>
        The day you choose to count from
        <input name="countFrom" type="date" defaultValue={countFrom} required />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save this one date"}
      </button>
    </form>
  );
}

export function LogForm({
  id,
  moodScore,
  sleepHours,
  loggedOn,
  note,
  userId,
  people,
  returnTo,
}: {
  id?: string;
  moodScore?: number;
  sleepHours?: string;
  loggedOn?: string;
  note?: string;
  userId?: string;
  people?: PersonOption[];
  returnTo?: string;
}) {
  const [state, action, pending] = useActionState(saveLog, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      {people && people.length > 0 ? (
        <label>
          Person
          <select name="userId" defaultValue={userId || people[0]?.id}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Mood score, 0 to 10
        <input name="moodScore" inputMode="numeric" defaultValue={moodScore ?? ""} required />
      </label>
      <label>
        Sleep hours, one decimal
        <input name="sleepHours" inputMode="decimal" defaultValue={sleepHours ?? ""} placeholder="7.0" required />
      </label>
      <label>
        Calendar day
        <input name="loggedOn" type="date" defaultValue={loggedOn || ""} required />
      </label>
      <label>
        Note, optional
        <textarea name="note" defaultValue={note || ""} maxLength={500} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Update log" : "Save log"}
      </button>
    </form>
  );
}

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  notifyOnDay,
  roles,
  canEditRole,
}: {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  roleId: string;
  active: boolean;
  notifyOnDay: boolean;
  roles: Array<{ id: string; name: string }>;
  canEditRole: boolean;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      {canEditRole ? (
        <label>
          Role
          <select name="roleId" defaultValue={roleId}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="roleId" value={roleId} />
      )}
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={active} />
        <span>Account can sign in</span>
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnDay" defaultChecked={notifyOnDay} />
        <span>Notice when a day number is filed</span>
      </label>
      <label>
        {id ? "Replacement password, optional" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={id ? undefined : 8} maxLength={72} />
      </label>
      {!canEditRole ? <p className="muted">Staff cannot edit roles. The server refuses a role change.</p> : null}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorName?: string;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={title || ""} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug || ""} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={excerpt || ""} />
      </label>
      <label>
        Note
        <textarea name="content" defaultValue={content || ""} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={authorName || ""} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={published ?? true} />
        <span>Published</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save note"}
      </button>
    </form>
  );
}
