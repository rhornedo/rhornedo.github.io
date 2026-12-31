"""Verify the published SQL example, including conflicting and absent labels."""
import sqlite3
from pathlib import Path
import unittest

class TestScores(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.db.executescript((Path(__file__).parents[1] / 'public' / 'score-review.sql').read_text())
        self.addCleanup(self.db.close)
    def test_repeated_match(self):
        raw = self.db.execute('SELECT count(*), avg(l.answer=r.answer) FROM latest l JOIN reference_export r USING (product, attribute)').fetchone()
        fixed = self.db.execute("SELECT count(*), avg(status='match') FROM decisions").fetchone()
        self.assertEqual(raw,(5,0.6))
        self.assertEqual(fixed,(4,0.75))
    def test_missing_or_conflicting(self):
        self.db.execute("INSERT INTO reference_export VALUES (103,'dishwasher_safe','Yes')")
        self.db.execute("DELETE FROM reference_export WHERE product=102")
        rows = self.db.execute("SELECT product, status FROM decisions ORDER BY product").fetchall()
        self.assertEqual(rows,[(101,'match'),(102,'missing'),(103,'conflict'),(104,'match')])

if __name__ == '__main__':
    unittest.main()

