import "server-only";
import { db } from "@/lib/db";

export type CourseVisibility = "all" | "private" | "groups";

export async function setCourseAudience(courseId: string, visibility: CourseVisibility, groupIds: string[] = []) {
  const sql = db();
  await sql.begin(async transaction => {
    await transaction`update academy_courses set visibility = ${visibility}, updated_at = now() where id = ${courseId}`;
    await transaction`delete from academy_course_groups where course_id = ${courseId}`;
    if (visibility === "groups" && groupIds.length) {
      await transaction`insert into academy_course_groups ${transaction(groupIds.map(groupId => ({ course_id: courseId, group_id: groupId })), "course_id", "group_id")}`;
    }
  });
}

export async function visibleCourseIds(userId?: string) {
  const sql = db();
  if (!userId) return sql<{ id: string }[]>`select id from academy_courses where visibility = 'all' and status = 'published'`;
  return sql<{ id: string }[]>`
    select distinct c.id
    from academy_courses c
    left join academy_course_groups cg on cg.course_id = c.id
    left join academy_group_members gm on gm.group_id = cg.group_id and gm.user_id = ${userId}
    left join academy_enrollments e on e.course_id = c.id and e.user_id = ${userId}
    where c.status = 'published'
      and (c.visibility = 'all' or gm.user_id is not null or e.user_id is not null)
  `;
}
