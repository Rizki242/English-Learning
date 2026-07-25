"use client";

import {
  BooleanField,
  BooleanInput,
  Create,
  Datagrid,
  Edit,
  List,
  NumberField,
  NumberInput,
  ReferenceField,
  ReferenceInput,
  required,
  SelectInput,
  SimpleForm,
  TextField,
  TextInput,
} from "react-admin";

/* -------------------------------------------------------------------------- */
/* Courses                                                                     */
/* -------------------------------------------------------------------------- */

export const CourseList = () => (
  <List>
    <Datagrid rowClick="edit">
      <NumberField source="id" />
      <TextField source="title" />
      <TextField source="imageSrc" />
    </Datagrid>
  </List>
);

export const CourseCreate = () => (
  <Create>
    <SimpleForm>
      <TextInput source="title" validate={[required()]} label="Judul" />
      <TextInput
        source="imageSrc"
        validate={[required()]}
        label="Gambar (mis. /es.svg)"
      />
    </SimpleForm>
  </Create>
);

export const CourseEdit = () => (
  <Edit>
    <SimpleForm>
      <NumberInput source="id" disabled />
      <TextInput source="title" validate={[required()]} label="Judul" />
      <TextInput source="imageSrc" validate={[required()]} label="Gambar" />
    </SimpleForm>
  </Edit>
);

/* -------------------------------------------------------------------------- */
/* Units                                                                       */
/* -------------------------------------------------------------------------- */

export const UnitList = () => (
  <List>
    <Datagrid rowClick="edit">
      <NumberField source="id" />
      <TextField source="title" />
      <TextField source="description" />
      <ReferenceField source="courseId" reference="courses" />
      <NumberField source="order" />
    </Datagrid>
  </List>
);

const unitForm = (
  <>
    <TextInput source="title" validate={[required()]} label="Judul" />
    <TextInput
      source="description"
      validate={[required()]}
      label="Deskripsi"
    />
    <ReferenceInput source="courseId" reference="courses" />
    <NumberInput source="order" validate={[required()]} label="Urutan" />
  </>
);

export const UnitCreate = () => (
  <Create>
    <SimpleForm>{unitForm}</SimpleForm>
  </Create>
);

export const UnitEdit = () => (
  <Edit>
    <SimpleForm>
      <NumberInput source="id" disabled />
      {unitForm}
    </SimpleForm>
  </Edit>
);

/* -------------------------------------------------------------------------- */
/* Lessons                                                                     */
/* -------------------------------------------------------------------------- */

export const LessonList = () => (
  <List>
    <Datagrid rowClick="edit">
      <NumberField source="id" />
      <TextField source="title" />
      <ReferenceField source="unitId" reference="units" />
      <NumberField source="order" />
    </Datagrid>
  </List>
);

const lessonForm = (
  <>
    <TextInput source="title" validate={[required()]} label="Judul" />
    <ReferenceInput source="unitId" reference="units" />
    <NumberInput source="order" validate={[required()]} label="Urutan" />
  </>
);

export const LessonCreate = () => (
  <Create>
    <SimpleForm>{lessonForm}</SimpleForm>
  </Create>
);

export const LessonEdit = () => (
  <Edit>
    <SimpleForm>
      <NumberInput source="id" disabled />
      {lessonForm}
    </SimpleForm>
  </Edit>
);

/* -------------------------------------------------------------------------- */
/* Challenges                                                                  */
/* -------------------------------------------------------------------------- */

export const ChallengeList = () => (
  <List>
    <Datagrid rowClick="edit">
      <NumberField source="id" />
      <TextField source="question" />
      <TextField source="type" />
      <ReferenceField source="lessonId" reference="lessons" />
      <NumberField source="order" />
    </Datagrid>
  </List>
);

const challengeForm = (
  <>
    <TextInput source="question" validate={[required()]} label="Pertanyaan" />
    <SelectInput
      source="type"
      validate={[required()]}
      label="Tipe"
      choices={[
        { id: "SELECT", name: "SELECT (pilih gambar)" },
        { id: "ASSIST", name: "ASSIST (pilih terjemahan)" },
      ]}
    />
    <ReferenceInput source="lessonId" reference="lessons" />
    <NumberInput source="order" validate={[required()]} label="Urutan" />
  </>
);

export const ChallengeCreate = () => (
  <Create>
    <SimpleForm>{challengeForm}</SimpleForm>
  </Create>
);

export const ChallengeEdit = () => (
  <Edit>
    <SimpleForm>
      <NumberInput source="id" disabled />
      {challengeForm}
    </SimpleForm>
  </Edit>
);

/* -------------------------------------------------------------------------- */
/* Challenge options                                                           */
/* -------------------------------------------------------------------------- */

export const ChallengeOptionList = () => (
  <List>
    <Datagrid rowClick="edit">
      <NumberField source="id" />
      <TextField source="text" />
      <BooleanField source="correct" />
      <ReferenceField source="challengeId" reference="challenges" />
      <TextField source="imageSrc" />
      <TextField source="audioSrc" />
    </Datagrid>
  </List>
);

const challengeOptionForm = (
  <>
    <TextInput source="text" validate={[required()]} label="Teks pilihan" />
    <BooleanInput source="correct" label="Jawaban benar" />
    <ReferenceInput source="challengeId" reference="challenges" />
    <TextInput source="imageSrc" label="Gambar (opsional)" />
    <TextInput source="audioSrc" label="Audio (opsional)" />
  </>
);

export const ChallengeOptionCreate = () => (
  <Create>
    <SimpleForm>{challengeOptionForm}</SimpleForm>
  </Create>
);

export const ChallengeOptionEdit = () => (
  <Edit>
    <SimpleForm>
      <NumberInput source="id" disabled />
      {challengeOptionForm}
    </SimpleForm>
  </Edit>
);
