-- Four fictional product reviews. This example uses SQLite.
-- Run with sqlite3 :memory: < score-review.sql
-- Question: What fraction of the latest decisions match a settled reference?
CREATE TEMP TABLE reviews (
  reviewer TEXT NOT NULL,
  product INTEGER NOT NULL,
  attribute TEXT NOT NULL,
  revision INTEGER NOT NULL,
  answer TEXT NOT NULL,
  UNIQUE (reviewer, product, attribute, revision)
);
CREATE TEMP TABLE reference_export (
  product INTEGER NOT NULL,
  attribute TEXT NOT NULL,
  answer TEXT NOT NULL
);
INSERT INTO reviews VALUES
  ('R1', 101, 'dishwasher_safe', 1, 'No'),
  ('R1', 101, 'dishwasher_safe', 2, 'Yes'),
  ('R1', 102, 'dishwasher_safe', 1, 'No'),
  ('R1', 103, 'dishwasher_safe', 1, 'Yes'),
  ('R1', 104, 'dishwasher_safe', 1, 'Yes');
INSERT INTO reference_export VALUES
  (101, 'dishwasher_safe', 'Yes'),
  (102, 'dishwasher_safe', 'No'),
  (103, 'dishwasher_safe', 'No'),
  (103, 'dishwasher_safe', 'No'),
  (104, 'dishwasher_safe', 'Yes');

CREATE TEMP VIEW latest AS
SELECT reviewer, product, attribute, answer FROM (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY reviewer, product, attribute ORDER BY revision DESC
  ) AS row_num
  FROM reviews
) WHERE row_num = 1;

-- The direct join repeats the third decision. Three matches in five rows.
SELECT reviewer, count(*) AS rows_scored,
       round(100.0 * avg(l.answer = r.answer), 1) AS direct_join_pct
FROM latest l JOIN reference_export r USING (product, attribute)
GROUP BY reviewer;

-- Distinguish a repeated answer from contradictory answers.
CREATE TEMP VIEW reference_check AS
SELECT product, attribute, count(*) AS raw_rows,
       count(DISTINCT answer) AS versions, min(answer) AS one_answer
FROM reference_export GROUP BY product, attribute;

SELECT * FROM reference_check WHERE raw_rows > 1;

-- Keep one row per decision. Conflicts and missing answers stay visible.
CREATE TEMP VIEW decisions AS
SELECT l.*, CASE
  WHEN r.versions IS NULL THEN 'missing'
  WHEN r.versions > 1 THEN 'conflict'
  WHEN l.answer = r.one_answer THEN 'match'
  ELSE 'mismatch'
END AS status
FROM latest l LEFT JOIN reference_check r USING (product, attribute);

SELECT reviewer,
       sum(status IN ('match', 'mismatch')) AS scored,
       sum(status IN ('missing', 'conflict')) AS held_out,
       round(100.0 * sum(status = 'match') /
           nullif(sum(status IN ('match', 'mismatch')), 0), 1) AS match_pct
FROM decisions GROUP BY reviewer;

