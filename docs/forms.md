# Biblioteca de formularios

Base reusable para formularios de la plataforma en `src/components/forms`.

## Stack

- `react-hook-form` para estado y validación de formularios
- `@hookform/resolvers` para conectar Zod
- `@dnd-kit/*` para drag and drop accesible y ordenable
- `clsx` + `tailwind-merge` para composición de clases

## Componentes base

- `Field`
- `TextInput`
- `Textarea`
- `SelectInput`
- `Checkbox`
- `RadioGroup`
- `DateInput`
- `Fieldset`
- `FormActions`

## Integración con RHF

Helpers en `src/components/forms/rhf.tsx`:

- `Form`
- `useZodForm`
- `FormTextField`
- `FormTextareaField`
- `FormSelectField`
- `FormCheckboxField`
- `FormRadioGroupField`
- `FormDateField`

## Arrays y drag and drop

Componentes/helpers:

- `FieldArraySection`
- `SortableList`
- `reorderFieldArray`

Patrón recomendado:

```tsx
const form = useZodForm(schema, {
  defaultValues: {
    rounds: [{ name: "", type: "GROUP_STAGE" }],
  },
});

const { fields, append, remove, move } = useFieldArray({
  control: form.control,
  name: "rounds",
});

<FieldArraySection
  title="Fases"
  description="Configura el pipeline competitivo"
  addLabel="Añadir fase"
  onAdd={() => append({ name: "", type: "GROUP_STAGE" })}
>
  <SortableList
    items={fields}
    onReorder={(nextItems) => reorderFieldArray(fields, move, nextItems)}
    renderItem={(item, index) => (
      <div className="grid gap-4 md:grid-cols-2">
        <FormTextField
          control={form.control}
          name={`rounds.${index}.name`}
          label="Nombre"
        />
        <FormSelectField
          control={form.control}
          name={`rounds.${index}.type`}
          label="Formato"
          options={[
            { label: "Grupos", value: "GROUP_STAGE" },
            { label: "Eliminatoria", value: "SINGLE_ELIMINATION" },
          ]}
        />
      </div>
    )}
  />
</FieldArraySection>
```

## Criterios de diseño

- Estética deportiva y moderna con superficies, bordes suaves y acento vivo
- Inputs consistentes entre light y dark mode
- Contenedores pensados para formularios largos y modulares
- Componentes preparados para combinar con i18n
