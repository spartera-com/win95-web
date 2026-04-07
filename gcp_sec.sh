# ── Variables — edit these if anything differs ────────────────────────────────
PROJECT_ID="spartera-demos"
REGION="us-central1"
REPO_NAME="win95-web"
SA_NAME="github-actions-win95"
GITHUB_REPO="spartera-com/win95-web"

# ── 1. Set active project ─────────────────────────────────────────────────────
gcloud config set project $PROJECT_ID

# ── 2. Enable required APIs ───────────────────────────────────────────────────
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  iam.googleapis.com

# ── 3. Create Artifact Registry repo ─────────────────────────────────────────
gcloud artifacts repositories create $REPO_NAME \
  --repository-format=docker \
  --location=$REGION \
  --description="Windoors 95 web app images"

# ── 4. Create service account ─────────────────────────────────────────────────
gcloud iam service-accounts create $SA_NAME \
  --display-name="GitHub Actions — $REPO_NAME"

SA_EMAIL="$SA_NAME@$PROJECT_ID.iam.gserviceaccount.com"

# ── 5. Grant required roles ───────────────────────────────────────────────────
for ROLE in \
  roles/run.admin \
  roles/artifactregistry.writer \
  roles/iam.serviceAccountUser; do
  gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SA_EMAIL" \
    --role="$ROLE"
done

# ── 6. Create JSON key ────────────────────────────────────────────────────────
gcloud iam service-accounts keys create sa-key.json \
  --iam-account=$SA_EMAIL

echo "✅ Key written to sa-key.json"

# ── 7. Push both secrets to GitHub in one shot ────────────────────────────────
gh secret set GCP_PROJECT_ID \
  --body="$PROJECT_ID" \
  --repo=$GITHUB_REPO

gh secret set GCP_SA_KEY \
  --body="$(cat sa-key.json)" \
  --repo=$GITHUB_REPO

echo "✅ Secrets pushed to $GITHUB_REPO"

# ── 8. Clean up key from disk ─────────────────────────────────────────────────
rm sa-key.json
echo "✅ sa-key.json deleted from local disk"

# ── 9. Verify secrets exist in repo ──────────────────────────────────────────
gh secret list --repo=$GITHUB_REPO