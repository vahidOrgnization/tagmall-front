"use client";

import { useMemo, useRef, useState } from "react";
import { FigmaCheckbox, FigmaSearchInput } from "@/components/ui/figma-inputs";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BoxShieldIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  EditIcon,
  InfoSquareIcon,
  PlusSimpleIcon,
  SellerUserIcon,
} from "@/icons";
import { toEnglishNumber, toPersianNumber } from "@/lib/client/utils";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";

const ROLES = [
  { value: "sales", label: "کارشناس فروش" },
  { value: "finance", label: "کارشناس مالی" },
  { value: "orders", label: "کارشناس سفارشات" },
];
const STATUSES = [
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];
const PERMISSIONS = [
  { value: "products", label: "محصولات من" },
  { value: "campaigns", label: "کمپین‌های فروش" },
  { value: "orders", label: "سفارشات" },
  { value: "finance", label: "امور مالی" },
  { value: "messages", label: "پیام‌ها" },
  { value: "users", label: "مدیریت کاربران" },
];
const GROUPS = [
  { value: "all", label: "همه کاربران" },
  { value: "sales", label: "کارشناسان فروش" },
  { value: "finance", label: "کارشناسان مالی" },
];
const PAGE_SIZE = 6;
const CONTROL =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80 motion-reduce:transition-none";
const PRIMARY = `flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-small [font-weight:325] text-text-on-primary hover:bg-primary-600 ${CONTROL}`;
const SECONDARY = `flex h-11 items-center justify-center gap-2 rounded-xl border border-border-default bg-surface px-4 text-small text-text-primary hover:bg-surface-subtle ${CONTROL}`;
const ICON_BUTTON = `flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-text-secondary hover:bg-primary-50 hover:text-primary ${CONTROL}`;

function labelFor(options, value) {
  return options.find((option) => option.value === value)?.label ?? "—";
}

function paginationItems(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, "end", total];
  if (current >= total - 2) return [1, "start", total - 2, total - 1, total];
  return [1, "start", current, "end", total];
}

function SelectControl({
  value,
  onChange,
  options,
  placeholder,
  placeholderValue = "",
  disabled = false,
  field = false,
  id,
  invalid = false,
}) {
  const choices = placeholder
    ? [{ value: placeholderValue, label: placeholder }, ...options]
    : options;
  const selectedLabel =
    choices.find((option) => option.value === value)?.label ?? placeholder ?? "—";

  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          data-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className={`${SECONDARY} ${field ? "max-lg:h-14" : ""} w-full justify-between px-3 disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronDownIcon size={20} className="shrink-0" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="theme-new yekan-bakh-ui z-210 min-w-32 rounded-xl border border-border-default bg-surface p-1 text-text-primary"
      >
        <DropdownMenuRadioGroup
          value={value || "__empty"}
          onValueChange={(next) => onChange(next === "__empty" ? "" : next)}
        >
          {choices.map((option) => (
            <DropdownMenuRadioItem
              key={option.value || "empty"}
              value={option.value || "__empty"}
              className="min-h-9 rounded-lg text-small"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserStatus({ status }) {
  return (
    <span
      className={`inline-flex rounded-lg px-3 py-1 text-caption ${status === "active" ? "bg-success-strong/10 text-success-strong" : "bg-surface-muted text-text-muted"}`}
    >
      {labelFor(STATUSES, status)}
    </span>
  );
}

function UserIdentity({ name }) {
  return (
    <span className="flex items-center gap-2 text-small text-text-primary">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-text-secondary">
        <SellerUserIcon size={20} />
      </span>
      <span>{name || "—"}</span>
    </span>
  );
}

function UserActions({ user, onEdit, onPermissions, compact = false }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {!compact && (
        <button
          type="button"
          className={ICON_BUTTON}
          aria-label="مشاهده دسترسی‌های اختصاص‌یافته"
          onClick={() => onPermissions(user)}
        >
          <BoxShieldIcon size={20} />
        </button>
      )}
      <button
        type="button"
        className={ICON_BUTTON}
        aria-label="ویرایش اطلاعات"
        onClick={() => onEdit(user)}
      >
        <EditIcon size={20} />
      </button>
    </div>
  );
}

function UsersTable({ users, onEdit, onPermissions }) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full text-center text-small [font-weight:325]">
        <thead className="bg-surface-muted text-caption text-text-muted [font-weight:325]">
          <tr>
            {[
              "نام و نام خانوادگی",
              "کد ملی",
              "شماره همراه",
              "نشانی ip",
              "سمت",
              "نام شعبه",
              "وضعیت",
              "عملیات",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="whitespace-nowrap px-2 py-3 first:rounded-r-xl last:rounded-l-xl"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-border-default">
              <td className="px-2 py-3 text-right">
                <UserIdentity name={user.name} />
              </td>
              <td className="px-2 py-3">
                {user.nationalId ? toPersianNumber(user.nationalId) : "—"}
              </td>
              <td className="px-2 py-3">{user.mobile ? toPersianNumber(user.mobile) : "—"}</td>
              <td className="px-2 py-3">
                {user.ip || <span className="text-text-muted">ip ثبت نشده</span>}
              </td>
              <td className="px-2 py-3">{labelFor(ROLES, user.role)}</td>
              <td className="px-2 py-3">{user.branchName || "—"}</td>
              <td className="px-2 py-3">
                <UserStatus status={user.status} />
              </td>
              <td className="px-2 py-3">
                <UserActions user={user} onEdit={onEdit} onPermissions={onPermissions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UserMobileCard({ user, onEdit, onPermissions, initiallyExpanded }) {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const details = [
    ["کد ملی", user.nationalId ? toPersianNumber(user.nationalId) : "—"],
    ["شماره همراه", user.mobile ? toPersianNumber(user.mobile) : "—"],
    ["نشانی ip", user.ip || "ip ثبت نشده"],
    ["سمت", labelFor(ROLES, user.role)],
    ["نام شعبه", user.branchName || "—"],
  ];

  return (
    <article className="rounded-card bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <UserIdentity name={user.name} />
        <div className="flex items-center gap-2">
          <UserActions user={user} onEdit={onEdit} onPermissions={onPermissions} compact />
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? "بستن جزئیات کاربر" : "نمایش جزئیات کاربر"}
            className={`flex items-center justify-center ${CONTROL}`}
          >
            {expanded ? <ChevronUpIcon size={20} /> : <ChevronDownIcon size={20} />}
          </button>
        </div>
      </div>
      {expanded && (
        <dl className="mt-3 flex flex-col gap-3 border-t border-border-default pt-3 text-small">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-2">
              <dt className="text-text-muted">{label}:</dt>
              <dd className="text-left">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between">
            <dt className="text-text-muted">وضعیت</dt>
            <dd>
              <UserStatus status={user.status} />
            </dd>
          </div>
        </dl>
      )}
    </article>
  );
}

function Field({ label, id, children, error }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-small [font-weight:325] text-text-primary">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-caption text-error-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function UserFormDialog({ user, mode, onClose, onCloseAutoFocus, branches }) {
  const readOnly = mode === "permissions";
  const formRef = useRef(null);
  const [form, setForm] = useState(() => ({
    name: user?.name ?? "",
    nationalId: user?.nationalId ?? "",
    mobile: user?.mobile ?? "",
    ip: user?.ip ?? "",
    role: user?.role ?? "",
    status: user?.status ?? "active",
    branchId: user?.branchId ?? "",
    permissions: user?.permissions ?? [],
  }));
  const [errors, setErrors] = useState({});
  const [unavailable, setUnavailable] = useState(false);
  const change = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setUnavailable(false);
  };
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "نام و نام خانوادگی را وارد کنید.";
    if (!/^\d{10}$/.test(toEnglishNumber(form.nationalId)))
      next.nationalId = "کد ملی باید ۱۰ رقم باشد.";
    if (!/^09\d{9}$/.test(toEnglishNumber(form.mobile)))
      next.mobile = "شماره همراه معتبر وارد کنید.";
    if (!form.role) next.role = "سمت کاربر را انتخاب کنید.";
    if (branches?.length && !form.branchId) next.branchId = "شعبه را انتخاب کنید.";
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector('[aria-invalid="true"], [data-invalid="true"]')?.focus(),
      );
    } else {
      setUnavailable(true);
    }
  };
  const togglePermission = (value, checked) => {
    change(
      "permissions",
      checked ? [...form.permissions, value] : form.permissions.filter((item) => item !== value),
    );
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        aria-describedby="seller-user-dialog-description"
        showCloseButton={false}
        overlayClassName="theme-new yekan-bakh-ui bg-black/40! backdrop-blur-none!"
        className="theme-new yekan-bakh-ui bottom-0! left-0! top-auto! w-full! max-w-none! max-h-[90dvh] translate-x-0! translate-y-0! overflow-y-auto rounded-b-none! rounded-t-card! border-0 bg-surface p-6! text-right text-text-primary shadow-modal lg:bottom-auto! lg:left-1/2! lg:top-1/2! lg:w-11/12! lg:max-w-3xl! lg:-translate-x-1/2! lg:-translate-y-1/2! lg:rounded-card!"
        dir="rtl"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-default lg:hidden"
        />
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <DialogTitle className="text-h4! text-right leading-(--text-h4--line-height)! [font-weight:450]! tracking-normal!">
              {readOnly ? "دسترسی‌های اختصاص‌یافته" : user ? "ویرایش اطلاعات کاربر" : "معرفی کاربر"}
            </DialogTitle>
            <DialogDescription id="seller-user-dialog-description" className="mt-1 text-right text-small text-text-muted">
              {readOnly ? user?.name : "اطلاعات، سمت و دسترسی های کاربر جدید را مشخص کنید."}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <button type="button" aria-label="بستن" className={`${ICON_BUTTON} max-lg:hidden`}>
              <CloseIcon size={20} />
            </button>
          </DialogClose>
        </div>
        <form ref={formRef} onSubmit={submit} noValidate>
          {!readOnly && (
            <>
              <h2 className="mb-3 hidden text-small [font-weight:325] lg:block">
                اطلاعات هویتی و حساب کاربری
              </h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {[
                  ["name", "نام و نام خانوادگی *", false],
                  ["nationalId", "کد ملی *", true],
                  ["mobile", "شماره همراه *", true],
                  ["ip", "نشانی ip", false],
                ].map(([key, label, numeric]) => (
                  <Field key={key} label={label} id={`seller-user-${key}`} error={errors[key]}>
                    <Input
                      id={`seller-user-${key}`}
                      variant="seller"
                      value={form[key]}
                      numeric={numeric}
                      maxLength={key === "nationalId" ? 10 : key === "mobile" ? 11 : undefined}
                      onChange={(event) => change(key, event.target.value)}
                      aria-invalid={Boolean(errors[key])}
                      aria-describedby={errors[key] ? `seller-user-${key}-error` : undefined}
                      required={key !== "ip"}
                      className="w-full rounded-xl bg-transparent text-small [font-weight:325] max-lg:h-14"
                    />
                  </Field>
                ))}
                <Field label="سمت کاربر *" id="seller-user-role" error={errors.role}>
                  <SelectControl
                    field
                    id="seller-user-role"
                    invalid={Boolean(errors.role)}
                    value={form.role}
                    onChange={(value) => change("role", value)}
                    options={ROLES}
                    placeholder="انتخاب سمت"
                  />
                </Field>
                <Field label="وضعیت کاربر *" id="seller-user-status">
                  <SelectControl
                    field
                    id="seller-user-status"
                    value={form.status}
                    onChange={(value) => change("status", value)}
                    options={STATUSES}
                  />
                </Field>
                <Field label="شعبه *" id="seller-user-branch" error={errors.branchId}>
                  <SelectControl
                    field
                    id="seller-user-branch"
                    invalid={Boolean(errors.branchId)}
                    value={form.branchId}
                    onChange={(value) => change("branchId", value)}
                    options={(branches ?? []).map((branch) => ({
                      value: String(branch.id),
                      label: branch.name,
                    }))}
                    placeholder={branches?.length ? "انتخاب شعبه" : "اطلاعات شعبه در دسترس نیست"}
                    disabled={!branches?.length}
                  />
                </Field>
              </div>
            </>
          )}
          <section className="mt-4 rounded-xl border border-border-default p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-small [font-weight:325]">دسترسی‌های اختصاص‌یافته</h2>
              <span className="rounded-lg bg-primary-50 px-2 py-1 text-caption text-primary">
                {toPersianNumber(form.permissions.length)} دسترسی انتخاب شده
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {PERMISSIONS.map((permission) => (
                <label key={permission.value} className="flex items-center gap-3 text-body [font-weight:325]">
                  <FigmaCheckbox
                    checked={form.permissions.includes(permission.value)}
                    disabled={readOnly}
                    className={
                      readOnly && form.permissions.includes(permission.value)
                        ? "border-0! bg-primary! bg-[url('/assets/figma-inputs/checkbox-check.svg')]! bg-[length:12px_9px]! bg-[position:4.3338px_5.5px]! bg-no-repeat!"
                        : undefined
                    }
                    onChange={(event) => togglePermission(permission.value, event.target.checked)}
                  />
                  {permission.label}
                </label>
              ))}
            </div>
          </section>
          {unavailable && (
            <p role="alert" className="mt-3 text-small text-error-medium">
              ثبت و ویرایش کاربران هنوز به سرویس متصل نیست. تغییرات ذخیره نشد.
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border-default pt-4">
            {!readOnly && (
              <p className="flex items-start gap-2 text-caption text-text-muted">
                <InfoSquareIcon size={16} className="shrink-0" />
                معرفی و ذخیرهٔ کاربر تا اتصال سرویس مدیریت کاربران در دسترس نیست.
              </p>
            )}
            <div className="flex w-full flex-col gap-2 lg:w-auto lg:flex-row-reverse">
              {!readOnly && (
                <button type="submit" className={`${PRIMARY} flex-1 lg:flex-none`}>
                  {user ? "ذخیره تغییرات" : "معرفی کاربر"}
                </button>
              )}
              <button
                type="button"
                className={`${SECONDARY} flex-1 lg:flex-none`}
                onClick={onClose}
              >
                {readOnly ? "بستن" : "انصراف"}
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function SellerUsers({ date, users = null, branches: branchOptions = null }) {
  const session = useSellerSession();
  const branches = branchOptions ?? session?.summary?.stores ?? null;
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const dialogTrigger = useRef(null);
  const filtered = useMemo(() => {
    const term = toEnglishNumber(query.trim()).toLowerCase();
    return (users ?? []).filter(
      (user) =>
        (group === "all" || user.role === group) &&
        (role === "all" || user.role === role) &&
        (status === "all" || user.status === status) &&
        (!term ||
          [user.name, user.nationalId, user.mobile].some(
            (value) => value != null && toEnglishNumber(value).toLowerCase().includes(term),
          )),
    );
  }, [users, group, role, status, query]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const openDialog = (next) => {
    dialogTrigger.current = document.activeElement;
    setDialog(next);
  };
  const edit = (user) => openDialog({ mode: "edit", user });
  const permissions = (user) => openDialog({ mode: "permissions", user });
  const introduce = () => openDialog({ mode: "create" });
  const filterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const changeRole = (value) => {
    setRole(value);
    if (group !== "all" && value !== "all" && group !== value) setGroup("all");
    setPage(1);
  };

  return (
    <div className="flex-1 bg-surface-muted bg-pattern-diagonal-fine">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-4 px-4 pb-24 pt-4 lg:gap-6 lg:px-10 lg:pb-10 lg:pt-10">
        <header className="flex flex-col gap-1">
          <h1 className="text-h4 [font-weight:450]">
            <span className="lg:hidden">مدیریت کاربران</span>
            <span className="hidden lg:inline">پنل فروشگاه تگ مال</span>
          </h1>
          {date && <p className="text-caption text-text-muted">امروز {date}</p>}
        </header>
        <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap">
          {GROUPS.map((item) => {
            const count = users
              ? users.filter((user) => item.value === "all" || user.role === item.value).length
              : null;
            return (
              <button
                type="button"
                key={item.value}
                aria-pressed={group === item.value}
                onClick={() => {
                  setGroup(item.value);
                  setRole("all");
                  setPage(1);
                }}
                className={`flex h-12 items-center justify-between gap-2 rounded-xl border px-3 text-mobile-body [font-weight:325] lg:h-10 lg:text-small lg:[font-weight:325] ${group === item.value ? "border-primary bg-primary text-text-on-primary" : "border-border-default bg-surface text-text-primary"} ${CONTROL}`}
              >
                {item.label}
                <span
                  className={`rounded-lg px-2 py-1 text-caption [font-weight:325] ${group === item.value ? "bg-primary-600" : "bg-surface-muted text-text-secondary"}`}
                >
                  {count == null ? "—" : toPersianNumber(count)}
                </span>
              </button>
            );
          })}
        </div>
        <section
          aria-label="جستجو و فیلتر کاربران"
          className="flex flex-col gap-3 rounded-2xl bg-surface p-3 lg:flex-row lg:items-center lg:p-4"
        >
          <div className="min-w-0 flex-1">
            <FigmaSearchInput
              aria-label="جستجو در کاربران"
              width="100%"
              size="small"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="جست و جو در نام و نام خانوادگی، کد ملی یا شماره همراه کاربر"
              className="max-lg:h-12 [&_input]:truncate"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:flex">
            <div className="lg:w-40">
              <SelectControl
                value={status}
                onChange={filterChange(setStatus)}
                options={STATUSES}
                placeholder="همه وضعیت‌ها"
                placeholderValue="all"
              />
            </div>
            <div className="lg:w-40">
              <SelectControl
                value={role}
                onChange={changeRole}
                options={ROLES}
                placeholder="همه سمت‌ها"
                placeholderValue="all"
              />
            </div>
          </div>
          <button type="button" onClick={introduce} className={`${PRIMARY} lg:hidden`}>
            <PlusSimpleIcon size={20} /> معرفی کاربر جدید
          </button>
        </section>
        <section
          className="flex flex-col gap-3 lg:rounded-card lg:bg-surface lg:p-6"
          aria-label="کاربران"
        >
          <div className="hidden items-center justify-between lg:flex">
            <h2 className="text-h4 [font-weight:450]">مدیریت کاربران</h2>
            <button type="button" onClick={introduce} className={`${PRIMARY} [font-weight:325]!`}>
              <PlusSimpleIcon size={20} /> معرفی کاربر جدید
            </button>
          </div>
          <UsersTable users={visible} onEdit={edit} onPermissions={permissions} />
          <div className="flex flex-col gap-3 lg:hidden">
            {visible.map((user, index) => (
              <UserMobileCard
                key={user.id}
                user={user}
                initiallyExpanded={index === 0}
                onEdit={edit}
                onPermissions={permissions}
              />
            ))}
          </div>
          {!visible.length && (
            <p
              role="status"
              className="rounded-card bg-surface p-6 text-center text-small text-text-muted lg:rounded-none"
            >
              {users === null
                ? "اطلاعات کاربران هنوز از سرویس دریافت نمی‌شود."
                : "کاربری مطابق این جستجو و فیلترها یافت نشد."}
            </p>
          )}
          {filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-caption text-text-muted">
              <nav aria-label="صفحه‌بندی کاربران" className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={`hidden lg:flex ${SECONDARY}`}
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  قبلی
                </button>
                {paginationItems(currentPage, pages).map((item) =>
                  typeof item === "string" ? (
                    <span key={item} aria-hidden="true" className="px-2">…</span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      aria-label={`صفحه ${toPersianNumber(item)}`}
                      aria-current={item === currentPage ? "page" : undefined}
                      onClick={() => setPage(item)}
                      className={`flex size-12 items-center justify-center rounded-xl text-small ${CONTROL} ${item === currentPage ? "bg-primary text-text-on-primary" : "bg-surface text-text-primary hover:bg-surface-subtle"}`}
                    >
                      {toPersianNumber(item)}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  className={`hidden lg:flex ${SECONDARY}`}
                  disabled={currentPage === pages}
                  onClick={() => setPage(currentPage + 1)}
                >
                  بعدی
                </button>
              </nav>
              {users !== null && (
                <span>
                  نمایش {toPersianNumber((currentPage - 1) * PAGE_SIZE + 1)} تا{" "}
                  {toPersianNumber(Math.min(currentPage * PAGE_SIZE, filtered.length))} از{" "}
                  {toPersianNumber(filtered.length)} کاربر
                </span>
              )}
            </div>
          )}
        </section>
      </div>
      {dialog && (
        <UserFormDialog
          key={`${dialog.mode}-${dialog.user?.id ?? "new"}`}
          user={dialog.user}
          mode={dialog.mode}
          branches={branches}
          onClose={() => setDialog(null)}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            dialogTrigger.current?.focus();
          }}
        />
      )}
    </div>
  );
}
