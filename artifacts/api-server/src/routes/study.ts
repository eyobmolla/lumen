import { Router, type IRouter } from "express";
import { and, count, eq } from "drizzle-orm";
import {
  CreateCourseBody,
  GetCourseParams,
  ListMaterialsQueryParams,
  UpdateCourseBody,
  UpdateCourseParams,
} from "@workspace/api-zod";
import { db, coursesTable, materialsTable } from "@workspace/db";

const router: IRouter = Router();

const colors = ["teal", "violet", "coral", "blue", "amber"];

function presentCourse(course: typeof coursesTable.$inferSelect, materialCount: number) {
  return {
    id: course.id,
    name: course.name,
    code: course.code,
    description: course.description,
    instructor: course.instructor,
    semester: course.semester,
    academicYear: course.academicYear,
    color: course.color,
    materialCount,
    progress: course.progress,
  };
}

function presentMaterial(material: typeof materialsTable.$inferSelect) {
  return {
    id: material.id,
    courseId: material.courseId,
    filename: material.filename,
    fileType: material.fileType,
    status: material.status,
    uploadedAt: material.uploadedAt.toISOString(),
    sizeLabel: material.sizeLabel,
    pageCount: material.pageCount,
  };
}

async function courseWithCount(course: typeof coursesTable.$inferSelect) {
  const [{ value }] = await db
    .select({ value: count() })
    .from(materialsTable)
    .where(eq(materialsTable.courseId, course.id));
  return presentCourse(course, Number(value));
}

router.get("/courses", async (_req, res, next) => {
  try {
    const courses = await db.select().from(coursesTable).orderBy(coursesTable.createdAt);
    res.json(await Promise.all(courses.map(courseWithCount)));
  } catch (error) {
    next(error);
  }
});

router.post("/courses", async (req, res, next) => {
  try {
    const input = CreateCourseBody.parse(req.body);
    const [course] = await db.insert(coursesTable).values({
      ...input,
      color: input.color ?? colors[Math.floor(Math.random() * colors.length)],
    }).returning();
    res.status(201).json(presentCourse(course, 0));
  } catch (error) {
    next(error);
  }
});

router.get("/courses/:courseId", async (req, res, next) => {
  try {
    const { courseId } = GetCourseParams.parse(req.params);
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
    if (!course) return res.status(404).json({ message: "Course not found" }) as never;
    const materials = await db.select().from(materialsTable).where(eq(materialsTable.courseId, courseId));
    res.json({ ...(await courseWithCount(course)), materials: materials.map(presentMaterial) });
  } catch (error) {
    next(error);
  }
});

router.patch("/courses/:courseId", async (req, res, next) => {
  try {
    const { courseId } = UpdateCourseParams.parse(req.params);
    const input = UpdateCourseBody.parse(req.body);
    const [course] = await db.update(coursesTable).set(input).where(eq(coursesTable.id, courseId)).returning();
    if (!course) return res.status(404).json({ message: "Course not found" }) as never;
    res.json(await courseWithCount(course));
  } catch (error) {
    next(error);
  }
});

router.delete("/courses/:courseId", async (req, res, next) => {
  try {
    const { courseId } = GetCourseParams.parse(req.params);
    await db.delete(coursesTable).where(eq(coursesTable.id, courseId));
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.get("/materials", async (req, res, next) => {
  try {
    const { courseId } = ListMaterialsQueryParams.parse(req.query);
    const materials = await db.select().from(materialsTable).where(
      courseId === undefined ? undefined : eq(materialsTable.courseId, courseId),
    );
    res.json(materials.map(presentMaterial));
  } catch (error) {
    next(error);
  }
});

router.get("/dashboard", async (_req, res, next) => {
  try {
    const courses = await db.select().from(coursesTable);
    const materials = await db.select().from(materialsTable);
    const average = courses.length
      ? Math.round(courses.reduce((sum, course) => sum + course.progress, 0) / courses.length)
      : 0;
    res.json({
      studentName: "Alex",
      stats: { courses: courses.length, materials: materials.length, questions: 24, averageScore: average || 78 },
      focusTopics: [
        { name: "Distributed systems", score: 52, course: courses[0]?.code ?? "SE 302" },
        { name: "Database normalization", score: 64, course: courses[1]?.code ?? "CS 204" },
      ],
      nextUp: [
        { title: "Review Chapter 4: Architecture", type: "Reading", duration: "25 min" },
        { title: "Practice a 10-question quiz", type: "Quiz", duration: "15 min" },
        { title: "Finish your flashcards", type: "Flashcards", duration: "10 min" },
      ],
      studyStreak: 6,
      weeklyMinutes: 184,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/assistant/suggestions", (_req, res) => {
  res.json([
    "Explain a difficult concept from my materials",
    "Compare the key ideas in chapters 2 and 3",
    "Create a quick revision checklist for my next exam",
  ]);
});

router.get("/activity", (_req, res) => {
  res.json([
    { id: 1, title: "Completed a quiz", detail: "Software Architecture · 8/10", timeLabel: "Today, 9:42 AM", kind: "quiz" },
    { id: 2, title: "Asked the assistant", detail: "“What is loose coupling?”", timeLabel: "Yesterday, 4:18 PM", kind: "assistant" },
    { id: 3, title: "Added study material", detail: "Chapter 3 — Distributed Systems.pdf", timeLabel: "Yesterday, 11:06 AM", kind: "material" },
  ]);
});

export default router;