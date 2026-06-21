import type { UserProfile } from "@/shared/types";

export default function ProfilePanel({ profile }: { profile: UserProfile }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <span className="step-pill">Step 1</span>
        <h2>个人画像</h2>
      </div>
      <dl className="profile-list">
        <div>
          <dt>当前版本</dt>
          <dd>{profile.versionName}</dd>
        </div>
        <div>
          <dt>过往经历</dt>
          <dd>{profile.experiences.join("、")}</dd>
        </div>
        <div>
          <dt>能力</dt>
          <dd>{profile.skills.join("、")}</dd>
        </div>
        <div>
          <dt>资源</dt>
          <dd>
            {profile.resources.cityAccess.join("、")}｜每周 {profile.resources.weeklyHours} 小时
          </dd>
        </div>
        <div>
          <dt>排除项</dt>
          <dd>{profile.exclusions.join("、")}</dd>
        </div>
      </dl>
    </section>
  );
}
