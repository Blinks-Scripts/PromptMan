#!/bin/bash
set -e  # exit on any error

if $# -lt 1; then
  echo "Usage: $0 <function_folder>"
  exit 1
fi

# Variables
PROJECT_ID="prompt-man-gcp"
REGION="us-central1"
REPO="prompt-man-images"
SERVICE=$1
IMAGE_TAG="latest"
IMAGE_NAME="us-central1-docker.pkg.dev/$PROJECT_ID/$REPO/$SERVICE:$IMAGE_TAG"
# Get Stripe secret key from ./.env
STRIPE_SECRET_KEY=$(cat ./.env | grep STRIPE_SECRET_KEY | cut -d "=" -f2)

echo "Building Docker image..."
docker build --platform linux/amd64 --build-arg FUNCTION_NAME=$1 -t $IMAGE_NAME .

echo "Authenticating Docker with Artifact Registry..."
gcloud auth configure-docker $REGION-docker.pkg.dev

echo "Pushing Docker image..."
docker push $IMAGE_NAME

echo "Deploying to Cloud Run..."
gcloud run deploy $SERVICE \
  --image $IMAGE_NAME \
  --region $REGION \
  --platform managed \
  --allow-unauthenticated \
  --project $PROJECT_ID \
  --set-env-vars STRIPE_SECRET_KEY=$STRIPE_SECRET_KEY

echo "Done! Your Cloud Run service should be live."
