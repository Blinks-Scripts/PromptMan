#
## create artifact registry
gcloud artifacts repositories create my-new-artifact-repo-name \
  --repository-format=docker \
  --location=us-central1

## authenticate to aritifact registry
`gcloud auth configure-docker us-central1-docker.pkg.dev`

## get images
`docker images`

## run a docker image locally (doesn't connect to anything)
`docker run -e PORT=8080 -p 8080:8080 us-central1-docker.pkg.dev/prompt-man-gcp/prompt-man-images/the-service-name:latest`

## tag image

### docker tag imageId imageRepository:tagName
`docker tag $IMAGE_ID$ \
us-central1-docker.pkg.dev/prompt-man-gcp/prompt-man-images/$SERVICE$:latest`

## push
`docker push us-central1-docker.pkg.dev/prompt-man-gcp/prompt-man-images/prompt-man:latest`

## deploy
`gcloud run deploy $SERVICE \
  --image $IMAGE_NAME \
  --region $REGION \
  --platform managed \
  --allow-unauthenticated \
  --project $PROJECT_ID`