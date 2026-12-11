from app.db import conn


def get_mastery_map(student_id):
    cur = conn.cursor()
    cur.execute("SELECT concept, score FROM mastery_records WHERE student_id = ?", (student_id,))
    return dict(cur.fetchall())


def get_goal(student_id):
    cur = conn.cursor()
    cur.execute("SELECT target_concept, description FROM goals WHERE student_id = ?", (student_id,))
    row = cur.fetchone()
    if row is None:
        return {"error": "Belum ada goal yang ditetapkan"}
    return {"target_concept": row[0], "description": row[1]}
