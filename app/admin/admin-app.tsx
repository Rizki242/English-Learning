"use client";

import simpleRestProvider from "ra-data-simple-rest";
import { Admin, Resource } from "react-admin";

import {
  ChallengeCreate,
  ChallengeEdit,
  ChallengeList,
  ChallengeOptionCreate,
  ChallengeOptionEdit,
  ChallengeOptionList,
  CourseCreate,
  CourseEdit,
  CourseList,
  LessonCreate,
  LessonEdit,
  LessonList,
  UnitCreate,
  UnitEdit,
  UnitList,
} from "./resources";

const dataProvider = simpleRestProvider("/api");

const AdminApp = () => {
  return (
    <Admin dataProvider={dataProvider}>
      <Resource
        name="courses"
        list={CourseList}
        create={CourseCreate}
        edit={CourseEdit}
        recordRepresentation="title"
        options={{ label: "Kursus" }}
      />
      <Resource
        name="units"
        list={UnitList}
        create={UnitCreate}
        edit={UnitEdit}
        recordRepresentation="title"
        options={{ label: "Unit" }}
      />
      <Resource
        name="lessons"
        list={LessonList}
        create={LessonCreate}
        edit={LessonEdit}
        recordRepresentation="title"
        options={{ label: "Lesson" }}
      />
      <Resource
        name="challenges"
        list={ChallengeList}
        create={ChallengeCreate}
        edit={ChallengeEdit}
        recordRepresentation="question"
        options={{ label: "Challenge" }}
      />
      <Resource
        name="challengeOptions"
        list={ChallengeOptionList}
        create={ChallengeOptionCreate}
        edit={ChallengeOptionEdit}
        recordRepresentation="text"
        options={{ label: "Pilihan jawaban" }}
      />
    </Admin>
  );
};

export default AdminApp;
