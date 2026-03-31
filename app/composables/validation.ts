// composables/useValidation.ts
import { string, number, boolean, array, ref, object, mixed } from "yup";

export const useValidation = () => {
  const { t } = useI18n();

  // Ensure messages are evaluated at validation time so they always match the current locale
  const msg = (key: string, params?: Record<string, any>) => (_ctx?: any) =>
    t(key as any, params as any) as string;

  const validation = {
    // name
    name: ({ key = "name", min = 2, max = 250 }) =>
      string()
        .trim()
        // .min(min, t(`inputs.${key}.min_error`))
        // .max(max, t(`inputs.${key}.max_error`))
        .required(msg(`inputs.${key}.required`)),

    // files
    files: ({ key = "files", min = 1, single = false }) =>
      single
        ? mixed()
            .test(
              "is-object-or-filelist",
              msg(`inputs.${key}.required`),
              (value) => {
                if (!value) return false;
                return typeof value === "object" || value instanceof FileList;
              }
            )
            .required(msg(`inputs.${key}.required`))
        : array()
            .of(string())
            .required(msg(`inputs.${key}.required`))
            .min(min, msg(`inputs.${key}.min_error`)),

    // nubmer_type
    number_type: (key = "", max = 1000) =>
      number()
        .required(msg(`inputs.${key}.required`))
        .positive(msg(`inputs.positive_number`))
        .integer(msg(`inputs.validation.number_type_error`))
        .max(max, msg(`inputs.${key}.max_error`))
        .typeError(msg(`inputs.validation.number_type_error`)),

    // phone
    phone: ({ length = 10 }) =>
      string()
        .trim()
        .matches(
          new RegExp(`^[0-9]{${length}}$`),
          msg(`inputs.validation.phone_invalid`, { length })
        )
        .required(msg(`inputs.validation.phone_invalid`, { length })),

    // email
    email: () =>
      string()
        .trim()
        .email(() => `${t("inputs.email.invalid")}email@example.com`)
        .matches(
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          () => `${t("inputs.email.invalid")}email@example.com`
        )
        .required(msg("inputs.email.required")),

    email_optional: () =>
      string()
        .trim()
        .nullable()
        .optional()
        .test(
          "is-valid-email",
          () => `${t("inputs.email.invalid")}email@example.com`,
          (value) => {
            if (!value) return true;
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          }
        ),

    // password
    password: () =>
      string()
        .trim()
        .required(
          () => t("validation.password", { field: t("inputs.password.label") })
        ),

    // current_password
    current_password: () =>
      string().trim().required(msg("inputs.current_password.required")),

    // password confirmation
    password_confirmation: () =>
      string()
        .trim()
        .oneOf(
          [ref("password"), null],
          msg("inputs.password_confirmation.mismatch")
        )
        .required(msg("inputs.password_confirmation.required")),

    // new password
    new_password: () =>
      string().trim().required(msg("inputs.new_password.required")),

    // new password confirmation
    new_password_confirmation: () =>
      string()
        .trim()
        .oneOf(
          [ref("password"), null],
          msg("inputs.new_password_confirmation.mismatch")
        )
        .required(msg("inputs.new_password_confirmation.required")),

    // select_option
    select_option: (key = "") =>
      number()
        .required(msg(`inputs.${key}.required`))
        .typeError(msg(`inputs.${key}.required`)),

    // checkbox
    checkbox: (key = "") =>
      boolean()
        .oneOf([true], msg(`inputs.${key}.required`))
        .required(msg(`inputs.${key}.required`)),

    // words_count
    words_count: ({ key = null, min = 2, max = 100 }) =>
      string()
        .trim()
        .test("minWords", msg(`inputs.${key || "name"}.min_error`), (val) => {
          if (!val) return true;
          const words = val.trim().split(/\s+/);
          return words.length >= min;
        })
        .test("maxWords", msg(`inputs.${key || "name"}.max_error`), (val) => {
          if (!val) return true;
          const words = val.trim().split(/\s+/);
          return words.length <= max;
        })
        .required(msg(`inputs.${key || "name"}.required`)),

    // url
    url: (key = "") =>
      string()
        .url(msg(`inputs.${key}.invalid`))
        .test("not-only-space", msg(`inputs.${key}.invalid`), (val) => {
          return !val || val.trim().length > 0;
        }),
  };

  return { validation };
};
