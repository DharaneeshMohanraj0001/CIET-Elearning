function TrainingPage() {
    return `
    <div class="training">

      <div class="training-header">
        <h2>🧠 Training Hub</h2>
        <p>
          Practice concepts freely or attempt workouts to earn credits.
        </p>
      </div>

      <div class="training-grid">

        <div class="training-card">
          <h3>Aptitude</h3>
          <p>
            Improve numerical ability, logical reasoning and problem-solving skills.
          </p>

          <div class="training-actions">
            <button class="practice-btn" onclick="startPractice('aptitude')">
              Practice
            </button>
            <button class="workout-btn" onclick="startWorkout('aptitude')">
              Workout
            </button>
          </div>
        </div>

        <div class="training-card dsa-disabled">
          <h3>DSA <span class="construction-tag">🚧</span></h3>
          <p>
            Build strong data structures and algorithmic thinking.
          </p>

          <div class="training-actions">
            <div class="dsa-notice">
              <span>🚧</span>
              <div>
                <b>Work Under Construction</b>
                <p>Available in few More days</p>
              </div>
            </div>
            <!-- DSA buttons disabled temporarily; re-enable by removing the dsa-notice div above and uncommenting below -->
            <!-- <button class="practice-btn" onclick="startPractice('dsa')">Practice</button> -->
            <!-- <button class="workout-btn" onclick="startWorkout('dsa')">Workout</button> -->
          </div>
        </div>

      </div>

    </div>
  `;
}

function startPractice(skill) {
    AppState.mode = "practice";
    AppState.skill = skill;

    startAssessmentSession(skill, "practice");

    navigate("assessment");
}

function startWorkout(skill) {
    AppState.mode = "workout";
    AppState.skill = skill;

    // Camera popup DISABLED for aptitude trial — uncomment when DSA webcam proctoring is ready
    // _showCameraPermissionPopup(skill);

    // Start directly without webcam
    startAssessmentSession(skill, "workout");
    navigate("assessment");
}

function _showCameraPermissionPopup(skill) {
    const existing = document.getElementById("camPermModal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "camPermModal";
    modal.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.65);
    backdrop-filter:blur(6px);display:flex;align-items:center;
    justify-content:center;z-index:99999;animation:modalFadeIn .2s ease;`;

    modal.innerHTML = `
    <div style="background:#fff;border-radius:20px;padding:36px 32px;
      max-width:380px;width:90%;text-align:center;
      box-shadow:0 20px 60px rgba(0,0,0,0.25);">
      <div style="font-size:3rem;margin-bottom:12px;">📷</div>
      <h3 style="color:#1f2937;font-size:1.2rem;margin:0 0 10px;font-weight:700;">
        Camera Access Required
      </h3>
      <p style="color:#6b7280;font-size:0.9rem;line-height:1.7;margin:0 0 8px;">
        Workout mode uses your camera to monitor the assessment session.
      </p>
      <p style="color:#6b7280;font-size:0.88rem;line-height:1.6;margin:0 0 24px;">
        Click <b style="color:#4f46e5;">Allow</b> when your browser asks for camera permission.
      </p>
      <div style="display:flex;gap:10px;">
        <button onclick="document.getElementById('camPermModal').remove()"
          style="flex:1;background:#f3f4f6;color:#6b7280;border:none;
          padding:12px;border-radius:12px;font-size:0.9rem;font-weight:600;cursor:pointer;">
          Cancel
        </button>
        <button onclick="_requestCameraAndStart('${skill}')"
          id="camAllowBtn"
          style="flex:1;background:linear-gradient(135deg,#4f46e5,#6366f1);
          color:#fff;border:none;padding:12px;border-radius:12px;
          font-size:0.9rem;font-weight:700;cursor:pointer;">
          Allow Camera &amp; Start
        </button>
      </div>
    </div>`;

    document.body.appendChild(modal);
    modal.addEventListener("click", e => { if (e.target === modal) modal.remove(); });
}

function _requestCameraAndStart(skill) {
    const btn = document.getElementById("camAllowBtn");
    if (btn) { btn.textContent = "Requesting...";
        btn.disabled = true; }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        _showCameraError("Your browser or device does not support camera access.");
        return;
    }

    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            // Release test stream — webcamEngine gets its own
            stream.getTracks().forEach(t => t.stop());
            const m = document.getElementById("camPermModal");
            if (m) m.remove();
            startAssessmentSession(skill, "workout");
            navigate("assessment");
        })
        .catch(err => {
            _showCameraError(
                err.name === "NotAllowedError" ?
                "Camera permission was denied. Please click the camera icon in your browser address bar and allow access, then try again." :
                "Could not access camera: " + err.message
            );
        });
}

function _showCameraError(msg) {
    const m = document.getElementById("camPermModal");
    if (m) m.remove();

    const err = document.createElement("div");
    err.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.65);
    backdrop-filter:blur(6px);display:flex;align-items:center;
    justify-content:center;z-index:99999;`;
    err.innerHTML = `
    <div style="background:#fff;border-radius:20px;padding:36px 32px;
      max-width:380px;width:90%;text-align:center;
      box-shadow:0 20px 60px rgba(0,0,0,0.25);">
      <div style="font-size:3rem;margin-bottom:12px;">🚫</div>
      <h3 style="color:#dc2626;font-size:1.1rem;margin:0 0 10px;">Camera Access Denied</h3>
      <p style="color:#6b7280;font-size:0.88rem;line-height:1.6;margin:0 0 24px;">${msg}</p>
      <button onclick="this.closest('div[style]').remove()"
        style="background:linear-gradient(135deg,#4f46e5,#6366f1);
        color:#fff;border:none;padding:11px 32px;border-radius:12px;
        font-size:0.9rem;font-weight:700;cursor:pointer;">OK, Got It</button>
    </div>`;
    document.body.appendChild(err);
    err.addEventListener("click", e => { if (e.target === err) err.remove(); });
}