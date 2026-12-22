"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { getSellerUsers, saveSellerUser } from "@/lib/server/actions/seller-panel";
import { FigmaCheckbox, FigmaSearchInput } from "@/components/ui/figma-inputs";
import { Input } from "@/components/ui/input";
import ClippedText from "@/components/ui/ClippedText";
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
import { toEnglishNumber, toPersianNumber } from "@/lib/client/utils";

const STATUSES = [
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];
const GROUPS = [
  { value: "all", label: "همه کاربران", width: "lg:w-[129px]" },
  { value: "sales", label: "کارشناسان فروش", width: "lg:w-[169px]" },
  { value: "finance", label: "کارشناسان مالی", width: "lg:w-[154px]" },
];
const PAGE_SIZE = 6;
const CONTROL =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80 motion-reduce:transition-none";
const PRIMARY = `flex h-[42px] max-lg:h-12 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-small [font-weight:325] text-text-on-primary hover:bg-primary-600 ${CONTROL}`;
const SECONDARY = `flex h-11 items-center justify-center gap-2 rounded-lg border border-border-default bg-surface px-5 text-small text-text-primary hover:bg-surface-subtle ${CONTROL}`;
const ICON_BUTTON = `flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-text-secondary hover:bg-primary-50 hover:text-primary ${CONTROL}`;

function UserIcon({ name, size }) {
  return <Image src={`/assets/figma-seller-users/${name}.svg`} alt="" width={size} height={size} />;
}

function roleLabel(user) {
  return user.roleLabel || "—";
}

function optionsFrom(values) {
  return Object.entries(values ?? {}).map(([value, label]) => ({ value, label }));
}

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
  label,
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
          aria-label={label ? `${label}، ${selectedLabel}` : undefined}
          data-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className={`flex w-full items-center justify-between gap-2 rounded-lg border-border-default bg-surface px-3 text-small [font-weight:325] text-text-primary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 ${field ? "h-11 border max-lg:h-14" : "h-10 border-2 max-lg:h-12"} ${CONTROL}`}
        >
          <span className="truncate">{selectedLabel}</span>
          <UserIcon name="chevron-down" size={20} />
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
      className={`inline-flex items-center justify-center rounded-lg px-[10px] py-[3px] text-caption [font-weight:325] max-lg:min-w-[76px] ${status === "active" ? "bg-success-strong/10 text-success-strong" : "bg-surface-muted text-text-muted"}`}
    >
      {labelFor(STATUSES, status)}
    </span>
  );
}

function UserIdentity({ name }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-small text-text-primary">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-text-secondary">
        <UserIcon name="user" size={20} />
      </span>
      <ClippedText className="min-w-0 truncate">{name || "—"}</ClippedText>
    </span>
  );
}

function UserActions({ user, onEdit, onPermissions, canManage }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {(user.membershipRole !== "STAFF" || !canManage) && (
        <button
          type="button"
          className={ICON_BUTTON}
          aria-label="مشاهده دسترسی‌های اختصاص‌یافته"
          onClick={() => onPermissions(user)}
        >
          <UserIcon name="edit" size={20} />
        </button>
      )}
      {canManage && user.membershipRole === "STAFF" && <button
        type="button"
        className={ICON_BUTTON}
        aria-label="ویرایش اطلاعات"
        onClick={() => onEdit(user)}
      >
        <UserIcon name="edit" size={20} />
      </button>}
    </div>
  );
}

function UsersTable({ users, onEdit, onPermissions, canManage }) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full table-fixed text-center text-small [font-weight:325]">
        <colgroup>
          {["w-[12.85%]", "w-[15.71%]", "w-[11.07%]", "w-[11.07%]", "w-[20.06%]", "w-[8.99%]", "w-[9.68%]", "w-[10.57%]"].map((width, index) => (
            <col key={index} className={width} />
          ))}
        </colgroup>
        <thead className="bg-surface-subtle text-caption text-text-muted [font-weight:325]">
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
                className="whitespace-nowrap px-2 py-3 first:rounded-r-lg last:rounded-l-lg"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="h-[60px] border-b border-border-default">
              <td className="px-2 py-3 text-right">
                <UserIdentity name={user.name} />
              </td>
              <td className="px-2 py-3">
                <ClippedText className="block truncate">{user.nationalId ? toPersianNumber(user.nationalId) : "—"}</ClippedText>
              </td>
              <td className="px-2 py-3">
                <ClippedText className="block truncate">{user.mobile ? toPersianNumber(user.mobile) : "—"}</ClippedText>
              </td>
              <td className="px-2 py-3">
                {user.ip ? (
                  <ClippedText className="block truncate">{toPersianNumber(user.ip)}</ClippedText>
                ) : <span className="text-text-muted">ip ثبت نشده</span>}
              </td>
              <td className="px-2 py-3"><ClippedText className="block truncate">{roleLabel(user)}</ClippedText></td>
              <td className="px-2 py-3"><ClippedText className="line-clamp-2">{user.branchName || "—"}</ClippedText></td>
              <td className="px-2 py-3">
                <UserStatus status={user.status} />
              </td>
              <td className="px-2 py-3">
                <UserActions user={user} onEdit={onEdit} onPermissions={onPermissions} canManage={canManage} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UserMobileCard({ user, onEdit, onPermissions, initiallyExpanded, canManage }) {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const details = [
    ["کد ملی", user.nationalId ? toPersianNumber(user.nationalId) : "—"],
    ["شماره همراه", user.mobile ? toPersianNumber(user.mobile) : "—"],
    ["نشانی ip", user.ip ? toPersianNumber(user.ip) : "ip ثبت نشده"],
    ["سمت", roleLabel(user)],
    ["نام شعبه", user.branchName || "—"],
  ];

  return (
    <article className="rounded-card bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <UserIdentity name={user.name} />
        <div className="flex items-center gap-2">
          <UserActions user={user} onEdit={onEdit} onPermissions={onPermissions} canManage={canManage} />
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? "بستن جزئیات کاربر" : "نمایش جزئیات کاربر"}
            className={`flex items-center justify-center ${CONTROL}`}
          >
            <span className={expanded ? "rotate-180" : ""}><UserIcon name="chevron-down" size={20} /></span>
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
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-small [font-weight:325] text-text-primary">
        {label.endsWith(" *") ? <>{label.slice(0, -2)} <span className="text-error">*</span></> : label}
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

function UserFormDialog({ user, mode, onClose, onCloseAutoFocus, branches, roles, permissionOptions, onSaved }) {
  const readOnly = mode === "permissions";
  const formRef = useRef(null);
  const [form, setForm] = useState(() => ({
    name: user?.name ?? "",
    nationalId: user?.nationalId ?? "",
    mobile: user?.mobile ?? "",
    ip: user?.ip ?? "",
    role: user?.role ?? "",
    status: user?.status ?? "active",
    branchId: user?.storeIds?.length === 1 ? String(user.storeIds[0]) : user?.storeIds?.length > 1 ? "current" : "all",
    permissions: user?.permissions ?? [],
  }));
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  const change = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setFailure("");
  };
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "نام و نام خانوادگی را وارد کنید.";
    if (!user && !/^\d{10}$/.test(toEnglishNumber(form.nationalId)))
      next.nationalId = "کد ملی باید ۱۰ رقم باشد.";
    if (!user && !/^09\d{9}$/.test(toEnglishNumber(form.mobile)))
      next.mobile = "شماره همراه معتبر وارد کنید.";
    if (!form.role) next.role = "سمت کاربر را انتخاب کنید.";
    if (!form.branchId) next.branchId = "شعبه را انتخاب کنید.";
    if (form.branchId !== "all" && form.permissions.some((item) => ["messages", "users"].includes(item)))
      next.branchId = "دسترسی پیام‌ها و مدیریت کاربران فقط برای همه شعب قابل تخصیص است.";
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector('[aria-invalid="true"], [data-invalid="true"]')?.focus(),
      );
      return;
    }
    setSaving(true);
    try {
      const result = await saveSellerUser(user?.id, {
        ...(!user && { name: form.name.trim(), national_id: toEnglishNumber(form.nationalId), mobile: toEnglishNumber(form.mobile) }),
        ip: form.ip || null,
        job_role: form.role,
        is_active: form.status === "active",
        permissions: form.permissions,
        store_ids: form.branchId === "all" ? null : form.branchId === "current" ? user.storeIds : [Number(form.branchId)],
      });
      if (!result.ok) {
        const fields = { name: "name", national_id: "nationalId", mobile: "mobile", ip: "ip", job_role: "role", is_active: "status", store_ids: "branchId", permissions: "permissions" };
        const fieldErrors = {};
        for (const [key, messages] of Object.entries(result.errors ?? {})) {
          const field = fields[key.split(".")[0]];
          if (field && messages?.[0]) fieldErrors[field] = messages[0];
        }
        setErrors(fieldErrors);
        setFailure(Object.keys(fieldErrors).length ? "" : result.message || "ذخیره اطلاعات انجام نشد.");
        if (Object.keys(fieldErrors).length) {
          requestAnimationFrame(() =>
            formRef.current?.querySelector('[aria-invalid="true"], [data-invalid="true"]')?.focus(),
          );
        }
      } else { toast.success(result.message || "اطلاعات ذخیره شد."); onSaved(); }
    } catch {
      setFailure("ارتباط با سرویس برقرار نشد.");
    } finally {
      setSaving(false);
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
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40! backdrop-blur-none!"
        className="theme-new yekan-bakh-ui bottom-0! left-0! top-auto! flex max-h-[90dvh] w-full! max-w-none! translate-x-0! translate-y-0! flex-col overflow-hidden rounded-b-none! rounded-t-card! border-0 bg-surface p-6! text-right text-text-primary shadow-modal lg:bottom-auto! lg:left-1/2! lg:top-1/2! lg:w-11/12! lg:max-w-[760px]! lg:-translate-x-1/2! lg:-translate-y-1/2! lg:rounded-card!"
        dir="rtl"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 shrink-0 rounded-full bg-border-default lg:hidden"
        />
        <div className="mb-[18px] flex shrink-0 items-center justify-between gap-3">
          <div>
            <DialogTitle className="text-h4! text-right leading-(--text-h4--line-height)! [font-weight:450]! tracking-normal!">
              {readOnly ? "دسترسی‌های اختصاص‌یافته" : user ? "ویرایش اطلاعات کاربر" : "معرفی کاربر"}
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-right text-small leading-(--text-small--line-height) text-text-muted">
              {readOnly ? user?.name : user ? "سمت، وضعیت و دسترسی‌های کاربر را ویرایش کنید." : "اطلاعات، سمت و دسترسی های کاربر جدید را مشخص کنید."}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <button type="button" aria-label="بستن" disabled={saving} className={`${ICON_BUTTON} max-lg:hidden`}>
              <UserIcon name="close" size={20} />
            </button>
          </DialogClose>
        </div>
        <form ref={formRef} onSubmit={submit} noValidate className="flex min-h-0 flex-col">
          <div className="seller-panel-scroll min-h-0 overflow-y-auto overscroll-contain pe-3">
            {!readOnly && (
              <>
                <h2 className="mb-3.5 hidden text-small [font-weight:325] lg:block">
                  اطلاعات هویتی و حساب کاربری
                </h2>
                <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 lg:grid-cols-2">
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
                        value={numeric ? toPersianNumber(form[key]) : form[key]}
                        numeric={numeric}
                        readOnly={Boolean(user) && key !== "ip"}
                        maxLength={key === "nationalId" ? 10 : key === "mobile" ? 11 : undefined}
                        onChange={(event) => change(key, event.target.value)}
                        aria-invalid={Boolean(errors[key])}
                        aria-describedby={errors[key] ? `seller-user-${key}-error` : undefined}
                        required={key !== "ip"}
                        className="w-full rounded-lg! bg-surface! text-small [font-weight:325] max-lg:h-14"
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
                      options={roles}
                      placeholder="انتخاب سمت"
                    />
                  </Field>
                  <Field label="وضعیت کاربر *" id="seller-user-status" error={errors.status}>
                    <SelectControl
                      field
                      id="seller-user-status"
                      invalid={Boolean(errors.status)}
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
                      options={[{ value: "all", label: "همه شعب" }, ...(user?.storeIds?.length > 1 ? [{ value: "current", label: user.branchName }] : []), ...(branches ?? []).map((branch) => ({
                        value: String(branch.id),
                        label: branch.name,
                      }))]}
                      placeholder={branches?.length ? "انتخاب شعبه" : "اطلاعات شعبه در دسترس نیست"}
                    />
                  </Field>
                </div>
              </>
            )}
            <section
              tabIndex={errors.permissions ? -1 : undefined}
              data-invalid={errors.permissions ? "true" : undefined}
              className="mt-[18px] rounded-lg p-4 ring-1 ring-inset ring-border-default"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-small [font-weight:325]">دسترسی‌های اختصاص‌یافته</h2>
                <span className="rounded-lg bg-primary-50 px-[10px] py-[3px] text-caption text-primary">
                  {toPersianNumber(form.permissions.length)} دسترسی انتخاب شده
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {permissionOptions.map((permission) => (
                  <label key={permission.value} className="flex items-center gap-2.5 text-small [font-weight:325]">
                    <FigmaCheckbox
                      checked={form.permissions.includes(permission.value)}
                      disabled={readOnly || (form.branchId !== "all" && ["messages", "users"].includes(permission.value) && !form.permissions.includes(permission.value))}
                      onChange={(event) => togglePermission(permission.value, event.target.checked)}
                    />
                    {permission.label}
                  </label>
                ))}
              </div>
              {errors.permissions && <p role="alert" className="mt-2 text-caption text-error-medium">{errors.permissions}</p>}
            </section>
            {failure && (
              <p role="alert" className="mt-3 text-small text-error-medium">
                {failure}
              </p>
            )}
          </div>
          <div className="relative mt-[18px] flex shrink-0 flex-wrap items-center justify-between gap-4 pt-4 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-border-default">
            {!readOnly && (
              <p className="flex items-start gap-2 text-caption text-text-muted">
                <span className="flex size-4 shrink-0 items-center justify-center"><UserIcon name="info" size={14} /></span>
                {user ? "اطلاعات هویتی حساب قابل تغییر نیست." : "پس از معرفی، کاربر با شماره همراه ثبت‌شده به پنل دسترسی خواهد داشت."}
              </p>
            )}
            <div className="flex w-full flex-col gap-2 lg:w-auto lg:flex-row-reverse">
              {!readOnly && (
                <button type="submit" disabled={saving} className={`${PRIMARY} h-11! px-5! w-full shrink-0 lg:w-auto`}>
                  {user ? "ذخیره تغییرات" : "معرفی کاربر"}
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                className={`${SECONDARY} w-full shrink-0 lg:w-auto`}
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

function displayUser(user) {
  return {
    id: user.id, name: user.name, nationalId: user.national_id, mobile: user.mobile,
    ip: user.ip, role: user.job_role, roleLabel: user.role_label, membershipRole: user.membership_role,
    status: user.is_active ? "active" : "inactive", permissions: user.permissions ?? [],
    storeIds: user.store_ids,
    branchName: user.store_ids === null ? "همه شعب" : user.store_names?.length === 1
      ? user.store_names[0] : `${toPersianNumber(user.store_names?.length ?? 0)} شعبه`,
  };
}

export default function SellerUsers({ date, initial }) {
  const [result, setResult] = useState(initial);
  const [metadata, setMetadata] = useState(initial?.ok ? initial.data : null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(false);
  const first = useRef(Boolean(initial?.ok));
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const dialogTrigger = useRef(null);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await getSellerUsers({
          search: toEnglishNumber(query.trim()), group, role: role === "all" ? undefined : role,
          active: status === "all" ? undefined : Number(status === "active"), page,
        });
        if (active) {
          const lastPage = response.ok ? response.data?.pagination?.last_page : null;
          if (lastPage && page > lastPage) setPage(lastPage);
          else {
            setResult(response);
            if (response.ok) setMetadata(response.data);
          }
        }
      } catch {
        if (active) setResult({ ok: false, message: "ارتباط با سرویس برقرار نشد." });
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [group, query, status, role, page, revision]);
  const data = result?.ok ? result.data : null;
  const branches = metadata?.stores ?? [];
  const roles = optionsFrom(metadata?.roles);
  const permissionOptions = optionsFrom(metadata?.permission_options);
  const visible = (data?.users ?? []).map(displayUser);
  const pages = data?.pagination?.last_page ?? 1;
  const currentPage = page;
  const total = data?.pagination?.total ?? 0;
  const firstItem =
    data?.pagination?.from ??
    ((data?.pagination?.current_page ?? page) - 1) * (data?.pagination?.per_page ?? PAGE_SIZE) + 1;
  const lastItem = data?.pagination?.to ?? Math.min(firstItem + visible.length - 1, total);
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
        <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap">
          {GROUPS.map((item) => {
            const count = data?.counts?.[item.value];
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
                className={`flex h-12 items-center justify-between gap-2 rounded-lg border px-4 text-mobile-body [font-weight:325] lg:h-10 lg:text-small lg:[font-weight:325] ${item.width} ${group === item.value ? "border-primary bg-primary text-text-on-primary" : "border-border-default bg-surface text-text-primary"} ${CONTROL}`}
              >
                {item.label}
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-caption [font-weight:325] ${group === item.value ? "bg-text-on-primary/20" : "bg-surface-muted text-text-secondary"}`}
                >
                  {count == null ? "—" : toPersianNumber(count)}
                </span>
              </button>
            );
          })}
        </div>
        <section
          aria-label="جستجو و فیلتر کاربران"
          className="flex flex-col gap-2.5 rounded-xl bg-surface p-3 lg:flex-row lg:items-center lg:gap-3 lg:p-4"
        >
          <div className="min-w-0 flex-1">
            <FigmaSearchInput
              aria-label="جستجو در کاربران"
              size="small"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="جست و جو در نام و نام خانوادگی، کد ملی یا شماره همراه کاربر"
              className="w-full max-lg:h-12 border-transparent! bg-surface-muted! [&_input]:truncate [&_input]:[font-weight:325]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:flex">
            <div className="lg:w-40">
              <SelectControl
                label="وضعیت کاربر"
                value={status}
                onChange={filterChange(setStatus)}
                options={STATUSES}
                placeholder="همه وضعیت‌ها"
                placeholderValue="all"
              />
            </div>
            <div className="lg:w-40">
              <SelectControl
                label="سمت کاربر"
                value={role}
                onChange={changeRole}
                options={roles}
                placeholder="همه سمت‌ها"
                placeholderValue="all"
              />
            </div>
          </div>
          {data?.can_manage && <button type="button" onClick={introduce} className={`${PRIMARY} lg:hidden`}>
            <UserIcon name="plus" size={16} /> معرفی کاربر جدید
          </button>}
        </section>
        <section
          className="flex flex-col gap-3 lg:rounded-card lg:bg-surface lg:p-6"
          aria-label="کاربران"
          aria-busy={loading}
        >
          <div className="hidden items-center justify-between lg:flex">
            <h2 className="text-h5 [font-weight:450]">کاربران</h2>
            {data?.can_manage && <button type="button" onClick={introduce} className={`${PRIMARY} [font-weight:600]!`}>
              <UserIcon name="plus" size={16} /> معرفی کاربر جدید
            </button>}
          </div>
          <UsersTable users={visible} onEdit={edit} onPermissions={permissions} canManage={data?.can_manage} />
          <div className="flex flex-col gap-3 lg:hidden">
            {visible.map((user, index) => (
              <UserMobileCard
                key={user.id}
                user={user}
                initiallyExpanded={index === 0}
                canManage={data?.can_manage}
                onEdit={edit}
                onPermissions={permissions}
              />
            ))}
          </div>
          {!visible.length && (
            <div className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center text-small text-text-muted lg:rounded-none">
              <p role="status">
                {!data
                  ? result?.message || "دریافت اطلاعات کاربران انجام نشد."
                  : "کاربری مطابق این جستجو و فیلترها یافت نشد."}
              </p>
              {!data && (
                <button
                  type="button"
                  disabled={loading}
                  className={SECONDARY}
                  onClick={() => setRevision((value) => value + 1)}
                >
                  تلاش دوباره
                </button>
              )}
            </div>
          )}
          {total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-caption text-text-muted">
              <nav aria-label="صفحه‌بندی کاربران" className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={`hidden h-8! px-3! text-caption! lg:flex ${SECONDARY}`}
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
                      className={`flex size-8 items-center justify-center rounded-lg text-caption ${CONTROL} ${item === currentPage ? "bg-primary text-text-on-primary" : "bg-surface text-text-primary hover:bg-surface-subtle"}`}
                    >
                      {toPersianNumber(item)}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  className={`hidden h-8! px-3! text-caption! lg:flex ${SECONDARY}`}
                  disabled={currentPage === pages}
                  onClick={() => setPage(currentPage + 1)}
                >
                  بعدی
                </button>
              </nav>
              {data && (
                <span>
                  نمایش {toPersianNumber(firstItem)} تا{" "}
                  {toPersianNumber(lastItem)} از{" "}
                  {toPersianNumber(total)} کاربر
                </span>
              )}
            </div>
          )}
        </section>
        </div>
      </div>
      {dialog && (
        <UserFormDialog
          key={`${dialog.mode}-${dialog.user?.id ?? "new"}`}
          user={dialog.user}
          mode={dialog.mode}
          branches={branches}
          roles={roles}
          permissionOptions={permissionOptions}
          onSaved={() => { setDialog(null); setRevision((value) => value + 1); }}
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
