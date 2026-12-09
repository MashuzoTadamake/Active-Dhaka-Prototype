import { ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
  demoBirthday,
  todayInDhaka,
  organizationTypes,
  seedAccounts,
} from "@/lib/accounts";
import type { DemoRole, Organizer } from "@/types";

export function OrganizationFields({
  organization,
  draft,
}: {
  organization?: Organizer;
  draft?: FormData;
}) {
  return (
    <>
      <label>
        Organization name
        <Input
          name="organization"
          required
          defaultValue={
            draft ? field(draft, "organization") : organization?.name
          }
          maxLength={100}
        />
      </label>
      <div className="workflow-select">
        <label htmlFor="organization-type">Organization type</label>
        <select
          id="organization-type"
          name="organizationType"
          required
          defaultValue={
            (draft ? field(draft, "organizationType") : organization?.type) ??
            ""
          }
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
          defaultValue={draft ? field(draft, "phone") : organization?.phone}
          maxLength={32}
        />
      </label>
      <label>
        Area served
        <Input
          name="areaServed"
          required
          defaultValue={
            draft ? field(draft, "areaServed") : organization?.neighborhood
          }
          maxLength={70}
        />
      </label>
    </>
  );
}

const guardianEmail = "samira.guardian@example.invalid";
const childMessage =
  "Children under 13 need a parent or guardian to create and manage their profile.";
const teenMessage =
  "To create a teen account, you need permission from your parent or guardian.";
type RegistrationRole = "participant" | "organizer" | "guardian";
const examples = [
  ["Try Child — Age 10", 10, "participant"],
  ["Try Teen — Age 16", 16, "participant"],
  ["Try Adult Participant — Age 21", 21, "participant"],
  ["Try Adult Organizer — Age 25", 25, "organizer"],
  ["Try Guardian — Age 35", 35, "guardian"],
] as const;
const destinations: Record<DemoRole, string> = {
  participant: "/",
  guardian: "/profile",
  organizer: "/organizer",
  admin: "/admin",
};
const field = (draft: FormData, name: string) => String(draft.get(name) ?? "");

function RegistrationForm({ guardianOnly }: { guardianOnly: boolean }) {
  const { register, accounts } = useDemo();
  const { state } = useLocation();
  const retryEmail =
    typeof state?.retryEmail === "string" ? state.retryEmail : "";
  const [dob, setDob] = useState("");
  const [role, setRole] = useState<RegistrationRole>("participant");
  const [sample, setSample] = useState<FormData>();
  const [sampleVersion, setSampleVersion] = useState(0);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    email: string;
    guardianEmail?: string;
  }>();
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (confirmation) confirmationHeading.current?.focus();
  }, [confirmation]);

  const age = ageOn(dob);
  const bracket = age === null ? null : ageBracket(age);
  const eligible = age !== null && age >= (guardianOnly ? 18 : 13);
  const chosenRole = guardianOnly
    ? "guardian"
    : bracket === "Teen"
      ? "participant"
      : role;

  function changeBirthday(value: string) {
    setDob(value);
    if ((ageOn(value) ?? 0) < 18) setRole("participant");
    setError(
      value && ageOn(value) === null
        ? "Enter a valid date of birth that is today or earlier."
        : "",
    );
  }

  function chooseSample(sampleAge: number, sampleRole: RegistrationRole) {
    const form = new FormData();
    const name =
      sampleAge < 18
        ? "Tuli Demo"
        : {
            participant: "Nila Demo",
            organizer: "Rafi Demo",
            guardian: "Mira Demo",
          }[sampleRole];
    const localPart = name.toLowerCase().replace(" ", ".");
    let email = `${localPart}@example.invalid`;
    for (
      let suffix = 2;
      accounts.some((account) => account.email === email);
      suffix++
    )
      email = `${localPart}${suffix}@example.invalid`;
    for (const [key, value] of Object.entries({
      name,
      email: retryEmail || email,
      phone: "01XXX-000-401",
      guardianEmail,
      organization: "Riverside Demo Arts",
      organizationType: "academy",
      areaServed: "Aftabnagar",
    }))
      form.set(key, value);
    changeBirthday(demoBirthday(sampleAge));
    setRole(sampleRole);
    setSample(form);
    setSampleVersion((version) => version + 1);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!eligible) return;
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirmPassword")) {
      setError("Passwords do not match.");
      event.currentTarget
        .querySelector<HTMLInputElement>('[name="confirmPassword"]')
        ?.focus();
      return;
    }
    form.set("role", chosenRole);
    if (
      retryEmail &&
      field(form, "email").trim().toLowerCase() ===
        retryEmail.trim().toLowerCase()
    )
      form.set("retry", "true");
    const result = register(form);
    if (!result.account) return setError(result.error);
    setConfirmation({
      email: result.account.email ?? "",
      guardianEmail: result.account.teenConsent
        ? field(form, "guardianEmail")
        : undefined,
    });
  }

  if (confirmation)
    return (
      <Card className="workflow-panel account-panel">
        <h2 ref={confirmationHeading} tabIndex={-1}>
          {confirmation.guardianEmail
            ? "Pending Guardian Approval"
            : "Account created"}
        </h2>
        <p>
          {confirmation.guardianEmail
            ? "Your account stays inactive until your guardian approves the request in their dashboard. No email was sent."
            : chosenRole === "guardian"
              ? "Sign in to add and manage child profiles."
              : "Sign in to start using your account."}
        </p>
        <div className="workflow-actions">
          {confirmation.guardianEmail && (
            <Button asChild>
              <Link
                to="/login"
                state={{
                  guardianOnly: true,
                  email: confirmation.guardianEmail,
                  review: true,
                }}
              >
                Open guardian sign-in
              </Link>
            </Button>
          )}
          <Button
            variant={confirmation.guardianEmail ? "outline" : "default"}
            asChild
          >
            <Link
              to="/login"
              state={{
                email: confirmation.email,
                guardianOnly: chosenRole === "guardian",
              }}
            >
              {chosenRole === "guardian"
                ? "Sign in to add a child profile"
                : "Sign In"}
            </Link>
          </Button>
        </div>
      </Card>
    );

  return (
    <Card className="workflow-panel account-panel">
      <form className="workflow-form registration-form" onSubmit={submit}>
        <div className="workflow-fields" key={sampleVersion}>
          <label>
            Full name
            <Input
              name="name"
              required
              maxLength={100}
              placeholder="Enter a fictional full name"
              defaultValue={sample ? field(sample, "name") : undefined}
              disabled={!eligible}
            />
          </label>
          <label>
            Date of birth
            <Input
              name="dateOfBirth"
              type="date"
              value={dob}
              required
              max={todayInDhaka()}
              onChange={(event) => changeBirthday(event.target.value)}
              aria-describedby="registration-age"
            />
          </label>
          <div
            id="registration-age"
            className="workflow-wide"
            aria-live="polite"
          >
            <p className="registration-age">
              {bracket
                ? `Age ${age} · ${bracket}`
                : "Enter your date of birth to see your account options."}
            </p>
            {guardianOnly && !eligible && (
              <p>A guardian must be at least 18 years old.</p>
            )}
            {!guardianOnly && bracket === "Child" && <p>{childMessage}</p>}
            {!guardianOnly && bracket === "Teen" && <p>{teenMessage}</p>}
            {eligible && bracket === "Adult" && (
              <p>You can create an account without guardian approval.</p>
            )}
          </div>
          {bracket === "Child" && !guardianOnly && (
            <div className="workflow-actions workflow-wide">
              <Button asChild>
                <Link to="/register?guardian=1">Create a guardian account</Link>
              </Button>
              <Button
                className="registration-guardian-link"
                variant="outline"
                asChild
              >
                <Link to="/login" state={{ guardianOnly: true }}>
                  Sign in to an existing guardian account
                </Link>
              </Button>
            </div>
          )}
          {eligible && (
            <>
              <div className="workflow-select">
                <label htmlFor="account-type">Account type</label>
                <select
                  id="account-type"
                  value={chosenRole}
                  onChange={(event) =>
                    setRole(event.target.value as RegistrationRole)
                  }
                >
                  {guardianOnly ? (
                    <option value="guardian">Guardian</option>
                  ) : bracket === "Teen" ? (
                    <option value="participant">Teen Participant</option>
                  ) : (
                    <>
                      <option value="participant">Adult Participant</option>
                      <option value="organizer">Organizer</option>
                      <option value="guardian">Guardian</option>
                    </>
                  )}
                </select>
              </div>
              <label>
                Email address
                <Input
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.invalid"
                  defaultValue={sample ? field(sample, "email") : retryEmail}
                />
              </label>
              {bracket === "Teen" ? (
                <label className="workflow-wide">
                  Guardian email
                  <Input
                    name="guardianEmail"
                    type="email"
                    required
                    placeholder={guardianEmail}
                    defaultValue={
                      sample ? field(sample, "guardianEmail") : undefined
                    }
                  />
                  <small>
                    Use an existing fictional guardian account in this browser.
                    No email is sent.
                  </small>
                </label>
              ) : chosenRole === "organizer" ? (
                <OrganizationFields draft={sample} />
              ) : (
                <label>
                  Fictional phone
                  <Input
                    name="phone"
                    required
                    maxLength={32}
                    placeholder="01XXX-000-401"
                    defaultValue={sample ? field(sample, "phone") : undefined}
                  />
                </label>
              )}
              <label>
                Password
                <Input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="off"
                  defaultValue={sample ? demoPassword : undefined}
                />
              </label>
              <label>
                Confirm password
                <Input
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="off"
                  defaultValue={sample ? demoPassword : undefined}
                />
              </label>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="filter-error">
            {error}
          </p>
        )}
        <div className="workflow-actions">
          <Button type="submit" disabled={!eligible}>
            Create Account
          </Button>
        </div>
        <details className="workflow-details account-examples">
          <summary>Try a fictional example</summary>
          <div className="workflow-actions">
            {examples
              .filter(
                ([, , exampleRole]) =>
                  !guardianOnly || exampleRole === "guardian",
              )
              .map(([label, sampleAge, sampleRole]) => (
                <Button
                  key={label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => chooseSample(sampleAge, sampleRole)}
                >
                  {label}
                </Button>
              ))}
          </div>
        </details>
      </form>
      <p>
        Already have an account?{" "}
        <Link className="text-link" to="/login">
          Sign In
        </Link>
      </p>
    </Card>
  );
}

function LoginForm() {
  const { account, login, logout, expireSession, sessionExpired } = useDemo();
  const navigate = useNavigate();
  const { state } = useLocation();
  const guardianOnly = state?.guardianOnly === true;
  const [email, setEmail] = useState(
    typeof state?.email === "string" ? state.email : "",
  );
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [notice, setNotice] = useState("");
  const destination = (role: DemoRole) =>
    role === "guardian" && state?.review === true
      ? "/profile#teen-consent"
      : destinations[role];
  const needsSwitch =
    account &&
    ((guardianOnly && account.role !== "guardian") ||
      (typeof state?.email === "string" &&
        state.email.trim().toLowerCase() !== account.email));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = login(
      email,
      String(new FormData(event.currentTarget).get("password") ?? ""),
      guardianOnly,
    );
    if (result.account)
      navigate(destination(result.account.role), { replace: true });
    else {
      setError(result.error);
      setCanRetry(result.canRetry === true);
    }
  }
  return (
    <Card className="workflow-panel account-panel">
      {account ? (
        <>
          <h2>Signed in as {account.displayName}</h2>
          {needsSwitch && (
            <p>Log out to continue with the other demo account.</p>
          )}
          <div className="workflow-actions">
            {!needsSwitch && (
              <Button asChild>
                <Link to={destination(account.role)}>
                  Continue to{" "}
                  {account.role === "participant"
                    ? "your feed"
                    : "your dashboard"}
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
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
        </>
      ) : (
        <form className="workflow-form" onSubmit={submit}>
          {guardianOnly && (
            <p>
              <ShieldCheck size={18} aria-hidden="true" /> Sign in with a
              fictional guardian account.
            </p>
          )}
          {(notice || sessionExpired) && (
            <p role="status">
              {notice ||
                "Your demo session expired after seven days of inactivity. Log in again to continue."}
            </p>
          )}
          <div className="workflow-fields">
            <label>
              Email address
              <Input
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setCanRetry(false);
                }}
              />
            </label>
            <label>
              Password
              <Input
                name="password"
                type="password"
                required
                autoComplete="off"
              />
            </label>
          </div>
          <details className="workflow-details account-examples">
            <summary>Use a demo account</summary>
            <div className="workflow-select">
              <label htmlFor="login-example">Fictional accounts</label>
              <select
                id="login-example"
                value={
                  seedAccounts.some((person) => person.email === email)
                    ? email
                    : ""
                }
                onChange={(event) => {
                  setEmail(event.target.value);
                  const password =
                    event.currentTarget.form?.querySelector<HTMLInputElement>(
                      'input[name="password"]',
                    );
                  if (password)
                    password.value = event.target.value ? demoPassword : "";
                  setError("");
                  setCanRetry(false);
                }}
              >
                <option value="">Choose an example or type your email</option>
                {seedAccounts
                  .filter(
                    (person) =>
                      canLogin(person) &&
                      (!guardianOnly || person.role === "guardian"),
                  )
                  .map((person) => (
                    <option key={person.id} value={person.email}>
                      {person.displayName} · {person.role}
                    </option>
                  ))}
              </select>
            </div>
          </details>
          {error && (
            <p className="filter-error" role="alert">
              {error}
            </p>
          )}
          <div className="workflow-actions">
            <Button type="submit">Sign In</Button>
            {canRetry ? (
              <Link
                className="text-link"
                to="/register"
                state={{ retryEmail: email }}
              >
                Request guardian approval again
              </Link>
            ) : null}
          </div>
          <p>
            Don’t have an account?{" "}
            <Link
              className="text-link"
              to={guardianOnly ? "/register?guardian=1" : "/register"}
            >
              Sign Up
            </Link>
          </p>
        </form>
      )}
    </Card>
  );
}

export function AccountsPage({
  registration = false,
}: {
  registration?: boolean;
}) {
  const { demoVersion } = useDemo();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const signingUp = registration || params.get("mode") === "signup";
  const guardianOnly = params.get("guardian") === "1";
  return (
    <div className="site-container page-content auth-page">
      <PageHeading
        title={
          signingUp
            ? guardianOnly
              ? "Create a guardian account"
              : "Sign Up"
            : "Sign In"
        }
        description={
          signingUp
            ? "Your date of birth determines which account you can create."
            : "Sign in to your Active Dhaka account."
        }
      />
      {signingUp ? (
        <RegistrationForm
          key={`${demoVersion}:${guardianOnly}`}
          guardianOnly={guardianOnly}
        />
      ) : (
        <LoginForm key={demoVersion} />
      )}
      <DemoNote>
        Simulated authentication. Use fictional details and the public demo
        password <strong>{demoPassword}</strong>.
      </DemoNote>
    </div>
  );
}
