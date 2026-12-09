import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDemo } from "@/components/demo-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DemoNote, PageHeading } from "@/components/page-parts";
import {
  ageBracket,
  ageOn,
  canLogin,
  demoPassword,
  organizationTypes,
  seedAccounts,
} from "@/lib/accounts";
import type { Organizer } from "@/types";

export function OrganizationFields({
  organization,
}: {
  organization?: Organizer;
}) {
  return (
    <>
      <label>
        Organization name
        <Input
          name="organization"
          required
          defaultValue={organization?.name}
          maxLength={100}
        />
      </label>
      <div className="workflow-select">
        <label htmlFor="organization-type">Organization type</label>
        <select
          id="organization-type"
          name="organizationType"
          required
          defaultValue={organization?.type ?? ""}
        >
          <option value="">Choose a type</option>
          {organizationTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </div>
      <label>
        Fictional contact phone
        <Input
          name="phone"
          placeholder="01XXX-000-401"
          required
          defaultValue={organization?.phone}
          maxLength={32}
        />
      </label>
      <label>
        Area served
        <Input
          name="areaServed"
          required
          defaultValue={organization?.neighborhood}
          maxLength={70}
        />
      </label>
    </>
  );
}
export function AccountsPage({
  registration = false,
}: {
  registration?: boolean;
}) {
  const { account, login, register, logout, expireSession } = useDemo();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [role, setRole] = useState("participant");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const age = ageOn(dob);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (registration) {
      const result = register(form);
      setNotice("");
      setError(result);
      if (!result) {
        setNotice("Demo account created. Use your fictional email to log in.");
        event.currentTarget.reset();
        setDob("");
      }
      return;
    }
    const result = login(email, String(form.get("password") ?? ""));
    setError(result);
    if (!result) navigate("/");
  }
  return (
    <div className="site-container page-content">
      <PageHeading
        title={registration ? "Create demo account" : "Demo login"}
        description="Use fictional details for this browser-only simulation."
      />
      <DemoNote>
        Use an email ending in example.invalid and the public demo password{" "}
        {demoPassword}. Never enter a real password or a child’s real details.
      </DemoNote>
      {account && !registration ? (
        <Card className="workflow-panel account-panel">
          <h2>Signed in as {account.displayName}</h2>
          <div className="workflow-actions">
            <Button
              onClick={() => {
                logout();
                setNotice("You logged out of the demo.");
              }}
            >
              Log out
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                expireSession();
                setNotice(
                  "The seven-day inactivity period was simulated. Log in again to continue.",
                );
              }}
            >
              Simulate session expiration
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="workflow-panel account-panel">
          <form className="workflow-form" onSubmit={submit}>
            <div className="workflow-fields">
              {registration && (
                <>
                  <label>
                    Fictional name
                    <Input name="name" required maxLength={100} />
                  </label>
                  <label>
                    Date of birth
                    <Input
                      name="dateOfBirth"
                      type="date"
                      required
                      value={dob}
                      onChange={(event) => setDob(event.target.value)}
                    />
                  </label>
                  {age !== null && (
                    <p className="workflow-wide" role="status">
                      Age {age} · {ageBracket(age)}
                      {age < 13 &&
                        ". Ask a guardian to create a child profile."}
                    </p>
                  )}
                  <div className="workflow-select">
                    <label htmlFor="account-role">Account type</label>
                    <select
                      id="account-role"
                      name="role"
                      value={role}
                      onChange={(event) => setRole(event.target.value)}
                    >
                      <option value="participant">Participant</option>
                      <option value="guardian">Guardian</option>
                      <option value="organizer">Organizer</option>
                    </select>
                  </div>
                  {role === "organizer" ? (
                    <OrganizationFields />
                  ) : (
                    (age === null || age >= 18) && (
                      <label>
                        Fictional phone
                        <Input
                          name="phone"
                          placeholder="01XXX-000-401"
                          required
                          maxLength={32}
                        />
                      </label>
                    )
                  )}
                </>
              )}
              {registration ? (
                <label>
                  Email
                  <Input
                    name="email"
                    type="email"
                    required
                    placeholder="name@example.invalid"
                  />
                </label>
              ) : (
                <div className="workflow-select">
                  <label htmlFor="login-example">Fictional accounts</label>
                  <select
                    id="login-example"
                    value={
                      seedAccounts.some((person) => person.email === email)
                        ? email
                        : ""
                    }
                    onChange={(event) => setEmail(event.target.value)}
                  >
                    <option value="">
                      Choose an example or type your email
                    </option>
                    {seedAccounts.filter(canLogin).map((person) => (
                      <option key={person.id} value={person.email}>
                        {person.displayName} · {person.role}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {!registration && (
                <label>
                  Email
                  <Input
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
              )}
              <label>
                Demo password
                <Input
                  name="password"
                  type="password"
                  required
                  minLength={registration ? 8 : undefined}
                  defaultValue={demoPassword}
                  autoComplete="off"
                />
              </label>
            </div>
            {error && (
              <p className="filter-error" role="alert">
                {error}
              </p>
            )}
            <div className="workflow-actions">
              <Button type="submit">
                {registration ? "Create demo account" : "Log in"}
              </Button>
              <Link
                className="text-link"
                to={registration ? "/login" : "/register"}
              >
                {registration ? "Go to demo login" : "Create an account"}
              </Link>
            </div>
          </form>
        </Card>
      )}
      {notice && (
        <p role="status" className="workflow-notice">
          {notice}
        </p>
      )}
    </div>
  );
}
