import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useController, useForm, type Control, type FieldPath, type FieldValues, type UseFormProps } from "react-hook-form";
import { z } from "zod";

import Field from "./Field";
import Checkbox from "./Checkbox";
import DateInput from "./DateInput";
import DateTimeInput from "./DateTimeInput";
import RadioGroup, { type RadioOption } from "./RadioGroup";
import SelectInput, { type SelectOption } from "./SelectInput";
import TextInput from "./TextInput";
import Textarea from "./Textarea";

type BaseFormFieldProps<TValues extends FieldValues, TName extends FieldPath<TValues>> = {
  control: Control<TValues>;
  name: TName;
  label: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  className?: string;
};

export { FormProvider as Form };

export function useZodForm<TValues extends FieldValues>(
  schema: z.ZodTypeAny,
  props?: Omit<UseFormProps<TValues>, "resolver">,
) {
  return useForm<TValues>({
    ...props,
    resolver: zodResolver(schema as never) as UseFormProps<TValues>["resolver"],
  });
}

export function FormTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: BaseFormFieldProps<TValues, TName> &
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "defaultValue" | "onChange">,
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field
      label={props.label}
      description={props.description}
      error={fieldState.error?.message}
      required={props.required}
      htmlFor={field.name}
      className={props.className}
    >
      <TextInput id={field.name} invalid={fieldState.invalid} {...props} {...field} value={field.value ?? ""} />
    </Field>
  );
}

export function FormTextareaField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: BaseFormFieldProps<TValues, TName> &
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "value" | "defaultValue" | "onChange">,
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field
      label={props.label}
      description={props.description}
      error={fieldState.error?.message}
      required={props.required}
      htmlFor={field.name}
      className={props.className}
    >
      <Textarea id={field.name} invalid={fieldState.invalid} {...props} {...field} value={field.value ?? ""} />
    </Field>
  );
}

export function FormSelectField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: BaseFormFieldProps<TValues, TName> & {
    options: SelectOption[];
    placeholder?: string;
  },
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field
      label={props.label}
      description={props.description}
      error={fieldState.error?.message}
      required={props.required}
      htmlFor={field.name}
      className={props.className}
    >
      <SelectInput
        id={field.name}
        invalid={fieldState.invalid}
        options={props.options}
        placeholder={props.placeholder}
        name={field.name}
        value={(field.value as string | undefined) ?? ""}
        onChange={field.onChange}
        onBlur={field.onBlur}
      />
    </Field>
  );
}

export function FormCheckboxField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: Omit<BaseFormFieldProps<TValues, TName>, "label"> & {
    label: React.ReactNode;
  },
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field error={fieldState.error?.message} className={props.className}>
      <Checkbox
        id={field.name}
        label={props.label}
        description={props.description}
        invalid={fieldState.invalid}
        checked={Boolean(field.value)}
        onChange={(event) => field.onChange(event.target.checked)}
      />
    </Field>
  );
}

export function FormRadioGroupField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: BaseFormFieldProps<TValues, TName> & {
    options: RadioOption[];
  },
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field
      label={props.label}
      description={props.description}
      error={fieldState.error?.message}
      required={props.required}
      className={props.className}
    >
      <RadioGroup
        name={field.name}
        value={(field.value as string | undefined) ?? ""}
        onChange={field.onChange}
        invalid={fieldState.invalid}
        options={props.options}
      />
    </Field>
  );
}

export function FormDateField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: BaseFormFieldProps<TValues, TName> & {
    locale?: string;
    placeholder?: string;
    min?: string;
    max?: string;
  },
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field
      label={props.label}
      description={props.description}
      error={fieldState.error?.message}
      required={props.required}
      htmlFor={field.name}
      className={props.className}
    >
      <DateInput
        id={field.name}
        invalid={fieldState.invalid}
        locale={props.locale}
        placeholder={props.placeholder}
        min={props.min}
        max={props.max}
        name={field.name}
        value={(field.value as string | undefined) ?? ""}
        onChange={field.onChange}
        onBlur={field.onBlur}
      />
    </Field>
  );
}

export function FormDateTimeField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: BaseFormFieldProps<TValues, TName> & {
    locale?: string;
    placeholder?: string;
    min?: string;
    max?: string;
    stepMinutes?: number;
    defaultTime?: string;
  },
) {
  const { field, fieldState } = useController({ control: props.control, name: props.name });

  return (
    <Field
      label={props.label}
      description={props.description}
      error={fieldState.error?.message}
      required={props.required}
      htmlFor={field.name}
      className={props.className}
    >
      <DateTimeInput
        id={field.name}
        invalid={fieldState.invalid}
        locale={props.locale}
        placeholder={props.placeholder}
        min={props.min}
        max={props.max}
        stepMinutes={props.stepMinutes}
        defaultTime={props.defaultTime}
        name={field.name}
        value={(field.value as string | undefined) ?? ""}
        onChange={field.onChange}
        onBlur={field.onBlur}
      />
    </Field>
  );
}

export function withFormProvider<TValues extends FieldValues>(
  form: ReturnType<typeof useForm<TValues>>,
  children: React.ReactNode,
) {
  return <FormProvider {...form}>{children}</FormProvider>;
}
