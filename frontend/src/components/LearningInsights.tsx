
import { Lightbulb } from 'lucide-react';
import type { Assessment } from '../types/assessment';
import {
  calculateTopicPerformance,
} from '../utils/assessmentUtils';

interface LearningInsightsProps {
  assessments: Assessment[];
}

export default function LearningInsights({
  assessments,
}: LearningInsightsProps) {
  const topics = calculateTopicPerformance(assessments);

  const weakestTopic = topics[0];

  if (topics.length === 0) {
    return null;
  }

  function getPerformanceColor(percentage: number) {
    if (percentage < 60) return '#B76E68';
    if (percentage < 75) return '#B69C88';
    return '#63836A';
  }

  return (
    <section className="profile-section">
      <h2>Learning insights</h2>

      <div className="insights-panel">
        <h3>Topic performance</h3>

        {topics.map((topic) => (
          <div
            className="topic-performance"
            key={JSON.stringify([
              topic.subject,
              topic.topic,
            ])}
          >
            <div className="topic-header">
              <div>
                <strong>{topic.topic}</strong>
                <p>
                  {topic.subject} ·{' '}
                  {topic.assessmentCount} assessment(s)
                </p>
              </div>

              <strong>
                {topic.percentage}%
              </strong>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-label={`${topic.topic} performance`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={topic.percentage}
            >
              <div
                className="progress-fill"
                style={{
                  width: `${topic.percentage}%`,
                  background: getPerformanceColor(
                    topic.percentage
                  ),
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {weakestTopic && weakestTopic.percentage < 75 && (
        <div className="recommendation-card">
          <Lightbulb size={22} />

          <div>
            <h3>
              Recommended focus: {weakestTopic.topic}
            </h3>

            <p>
              This is the lowest-performing assessed topic
              at {weakestTopic.percentage}%.
              Consider reviewing it in your next session.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
