import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  Compass,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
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
const accountTypes = {
  participant: {
    title: "Participant",
    Icon: Compass,
    description:
      "Find activities, explore the map, save listings and express interest.",
  },
  organizer: {
    title: "Organizer",
    Icon: Building2,
    description:
      "Create listings, add covers, pin venues on the map and manage interest.",
  },
  guardian: {
    title: "Guardian",
    Icon: UsersRound,
    description: "Manage child profiles and respond to teen consent requests.",
  },
};
type RegistrationRole = keyof typeof accountTypes;
const examples = [
  ["Try Child — Age 10", 10, "participant"],
  ["Try Teen — Age 16", 16, "participant"],
  ["Try Adult Participant — Age 21", 21, "participant"],
  ["Try Adult Organizer — Age 25", 25, "organizer"],
  ["Try Guardian — Age 35", 35, "guardian"],
] as const;
const steps = [
  ["Date of birth", "Birthday"],
  ["Age classification", "Age"],
  ["Account type", "Type"],
  ["Account information", "Details"],
  ["Confirmation", "Finish"],
] as const;
const destinations: Record<DemoRole, string> = {
  participant: "/",
  guardian: "/profile",
  organizer: "/organizer",
  admin: "/admin",
};
const field = (draft: FormData, name: string) => String(draft.get(name) ?? "");

function RegistrationForm() {
  const { register, accounts } = useDemo();
  const { state } = useLocation();
  const retry = typeof state?.retryEmail === "string";
  const [step, setStep] = useState(0);
  const [dob, setDob] = useState("");
  const [childDob, setChildDob] = useState("");
  const [role, setRole] = useState<RegistrationRole>("participant");
  const [draft, setDraft] = useState(() => {
    const form = new FormData();
    if (retry) form.set("email", state.retryEmail);
    return form;
  });
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    email: string;
    guardianEmail?: string;
  }>();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    else moved.current = true;
  }, [step, childDob]);

  const age = ageOn(dob);
  const bracket = age === null ? null : ageBracket(age);
  const effectiveRole = childDob
    ? "guardian"
    : bracket === "Teen"
      ? "participant"
      : role;
  const knownGuardian = accounts.find(
    (person) =>
      person.role === "guardian" &&
      person.email === guardianEmail &&
      !person.suspended,
  );

  function go(next: number) {
    setError("");
    setStep(next);
  }
  function sample(sampleAge: number, sampleRole: RegistrationRole) {
    setDob(demoBirthday(sampleAge));
    setRole(sampleRole);
    const sampleData = new FormData();
    const names = {
      participant: sampleAge < 18 ? "Tuli Demo" : "Nila Demo",
      organizer: "Rafi Demo",
      guardian: "Mira Demo",
    };
    const base =
      sampleRole === "participant" && sampleAge < 18
        ? "tuli.demo"
        : names[sampleRole].toLowerCase().replace(" ", ".");
    let email = `${base}@example.invalid`;
    for (
      let suffix = 2;
      accounts.some((person) => person.email === email);
      suffix++
    )
      email = `${base}${suffix}@example.invalid`;
    for (const [key, value] of Object.entries({
      name: names[sampleRole],
      email,
      phone: "01XXX-000-401",
      guardianEmail: knownGuardian?.email ?? "",
      organization: "Riverside Demo Arts",
      organizationType: "academy",
      areaServed: "Aftabnagar",
    }))
      sampleData.set(key, value);
    setDraft(sampleData);
    setError("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0) {
      if (age === null)
        return setError(
          "Enter a valid date of birth that is today or earlier.",
        );
      if (childDob && age < 18)
        return setError("A guardian must be at least 18 years old.");
    }
    if (step < 3) {
      go(step + 1);
      return;
    }

    const form = new FormData(event.currentTarget);
    form.set("dateOfBirth", dob);
    form.set("role", effectiveRole);
    if (
      retry &&
      field(form, "email").trim().toLowerCase() ===
        state.retryEmail.trim().toLowerCase()
    )
      form.set("retry", "true");
    const result = register(form);
    form.delete("password");
    setDraft(form);
    if (!result.account) return setError(result.error);
    setConfirmation({
      email: result.account.email ?? "",
      guardianEmail: result.account.teenConsent
        ? field(form, "guardianEmail")
        : undefined,
    });
    go(4);
  }

  const headingText =
    step === 0
      ? childDob
        ? "Enter the guardian’s date of birth"
        : "When were you born?"
      : step === 1
        ? "Your age group"
        : step === 2
          ? bracket === "Child"
            ? "Continue with a guardian"
            : "Choose your account type"
          : step === 3
            ? "Enter fictional account details"
            : confirmation?.guardianEmail
              ? "Pending Guardian Approval"
              : "Demo account created";

  return (
    <Card className="workflow-panel account-panel registration-panel">
      <ol className="registration-progress" aria-label="Registration progress">
        {steps.map(([label, compact], index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            data-done={index < step}
            aria-label={`Step ${index + 1}, ${label}`}
          >
            <span>{index + 1}</span>
            <span className="registration-step-full" aria-hidden="true">
              {label}
            </span>
            <span className="registration-step-compact" aria-hidden="true">
              {compact}
            </span>
          </li>
        ))}
      </ol>
      <form className="workflow-form registration-form" onSubmit={submit}>
        <h2 ref={heading} tabIndex={-1}>
          {headingText}
        </h2>
        {step === 0 && (
          <>
            <p>
              {childDob
                ? "Use the fictional adult guardian’s birthday."
                : "Your birthday determines which account options you can use."}
            </p>
            <label>
              Date of birth
              <Input
                name="dateOfBirth"
                type="date"
                required
                max={todayInDhaka()}
                value={dob}
                onChange={(event) => {
                  setDob(event.target.value);
                  setError("");
                }}
                onInvalid={(event) => {
                  event.preventDefault();
                  setError(
                    "Enter a valid date of birth that is today or earlier.",
                  );
                }}
              />
            </label>
            <div className="registration-samples">
              <p>Fill with fictional demo information</p>
              <div className="workflow-actions">
                {examples
                  .filter(
                    ([, , exampleRole]) =>
                      !childDob || exampleRole === "guardian",
                  )
                  .map(([label, sampleAge, sampleRole]) => (
                    <Button
                      key={label}
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => sample(sampleAge, sampleRole)}
                    >
                      {label}
                    </Button>
                  ))}
              </div>
            </div>
          </>
        )}
        {step <= 2 && bracket && (
          <p role="status" className="registration-age">
            Age {age} · {bracket}
          </p>
        )}
        {step === 1 && (
          <p>
            {bracket === "Child"
              ? childMessage
              : bracket === "Teen"
                ? teenMessage
                : "Adults can create a participant, organizer or guardian account."}
          </p>
        )}
        {step === 2 &&
          (bracket === "Child" ? (
            <>
              <p>{childMessage}</p>
              <div className="workflow-actions">
                <Button
                  type="button"
                  onClick={() => {
                    setChildDob(dob);
                    setDob("");
                    setRole("guardian");
                    setDraft(new FormData());
                    go(0);
                  }}
                >
                  Create a guardian account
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
            </>
          ) : (
            <>
              {bracket === "Teen" && <p>{teenMessage}</p>}
              <fieldset className="registration-roles">
                <legend className="sr-only">Account type</legend>
                {(Object.keys(accountTypes) as RegistrationRole[])
                  .filter((type) =>
                    bracket === "Teen"
                      ? type === "participant"
                      : childDob
                        ? type === "guardian"
                        : true,
                  )
                  .map((type) => {
                    const { Icon, title, description } = accountTypes[type];
                    return (
                      <label className="registration-role" key={type}>
                        <input
                          type="radio"
                          name="accountType"
                          value={type}
                          checked={effectiveRole === type}
                          onChange={() => setRole(type)}
                        />
                        <Icon aria-hidden="true" size={20} />
                        <span>
                          <strong>{title}</strong>
                          <small>{description}</small>
                        </span>
                      </label>
                    );
                  })}
              </fieldset>
            </>
          ))}
        {step === 3 && (
          <>
            <p>
              {ageBracket(age ?? 0)} · {accountTypes[effectiveRole].title}
              {bracket === "Teen" ? " · Guardian permission required" : ""}
            </p>
            <div className="workflow-fields" key={effectiveRole}>
              <label>
                Fictional name
                <Input
                  name="name"
                  required
                  maxLength={100}
                  defaultValue={field(draft, "name")}
                />
              </label>
              <label>
                Email
                <Input
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.invalid"
                  defaultValue={field(draft, "email")}
                />
              </label>
              {bracket === "Teen" ? (
                <label>
                  Guardian email
                  <Input
                    name="guardianEmail"
                    type="email"
                    required
                    placeholder={guardianEmail}
                    defaultValue={field(draft, "guardianEmail")}
                  />
                  <small>
                    Use an existing fictional guardian account in this browser.
                    No email is sent.
                  </small>
                </label>
              ) : effectiveRole === "organizer" ? (
                <OrganizationFields draft={draft} />
              ) : (
                <label>
                  Fictional phone
                  <Input
                    name="phone"
                    required
                    maxLength={32}
                    placeholder="01XXX-000-401"
                    defaultValue={field(draft, "phone")}
                  />
                </label>
              )}
              <label>
                Demo password
                <Input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  defaultValue={demoPassword}
                  autoComplete="off"
                />
              </label>
            </div>
          </>
        )}
        {step === 4 && confirmation && (
          <>
            {confirmation.guardianEmail ? (
              <>
                <p>
                  <Clock3 size={20} aria-hidden="true" /> Your request is in the
                  guardian’s dashboard. Your account stays inactive until they
                  approve it.
                </p>
                <p>
                  Use the guardian’s own demo sign-in to review the request. No
                  email was sent.
                </p>
              </>
            ) : (
              <p>
                <CheckCircle2 size={20} aria-hidden="true" />{" "}
                {effectiveRole === "guardian"
                  ? "Sign in to add and manage child profiles."
                  : "Sign in to open your demo workspace."}
              </p>
            )}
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
                    Open demo guardian sign-in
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
                    guardianOnly: effectiveRole === "guardian",
                  }}
                >
                  {effectiveRole === "guardian"
                    ? "Sign in to add a child profile"
                    : "Go to demo login"}
                </Link>
              </Button>
            </div>
          </>
        )}
        {error && (
          <p className="filter-error" role="alert">
            {error}
          </p>
        )}
        {step < 4 && (
          <div className="workflow-actions registration-navigation">
            {(step > 0 || childDob) && (
              <Button
                type="button"
                variant="outline"
                onClick={(event) => {
                  if (step === 3 && event.currentTarget.form) {
                    const form = new FormData(event.currentTarget.form);
                    form.delete("password");
                    setDraft(form);
                  }
                  if (step) go(step - 1);
                  else {
                    setDob(childDob);
                    setChildDob("");
                    go(2);
                  }
                }}
              >
                <ArrowLeft /> Back
              </Button>
            )}
            {!(bracket === "Child" && step === 2) && (
              <Button type="submit">
                {step === 3
                  ? bracket === "Teen"
                    ? "Request guardian approval"
                    : "Create demo account"
                  : "Continue"}{" "}
                <ArrowRight />
              </Button>
            )}
          </div>
        )}
      </form>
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
            <label>
              Email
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
              Demo password
              <Input
                name="password"
                type="password"
                required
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
            <Button type="submit">Log in</Button>
            {canRetry ? (
              <Link
                className="text-link"
                to="/register"
                state={{ retryEmail: email }}
              >
                Request guardian approval again
              </Link>
            ) : (
              <Link className="text-link" to="/register">
                Create an account
              </Link>
            )}
          </div>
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
  return (
    <div className="site-container page-content">
      <PageHeading
        title={registration ? "Create a demo account" : "Demo login"}
        description={
          registration
            ? "Start with a fictional birthday to see the right account options."
            : "Sign in to your fictional Active Dhaka account."
        }
      />
      <DemoNote>
        Authentication and guardian verification are simulated. Use fictional
        details and the public demo password {demoPassword}. Leave real
        passwords and children’s details out of the demo.
      </DemoNote>
      {registration ? (
        <RegistrationForm key={demoVersion} />
      ) : (
        <LoginForm key={demoVersion} />
      )}
      {registration && (
        <p className="account-footer">
          <Link className="text-link" to="/login">
            Already have a demo account? Sign in
          </Link>
        </p>
      )}
    </div>
  );
}
