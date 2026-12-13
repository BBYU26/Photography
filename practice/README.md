# Practice photos

Copy each lesson's assignment photos into a folder named after the lesson, for example `lesson-02-exposure-dials/`. Keep the files straight from the camera (JPEG, RAF or HIF): the settings are read from their metadata.

For a debrief, open the trainer's My photos tab and pick the folder. It reads the photos on your device and uploads nothing. Claude works in the cloud now and can't see this folder. So share a screenshot of the summary, and attach a few photos if it needs to see them. On a computer with this repository and Node, `node tools/photo-stats.js practice/lesson-02-exposure-dials --files` prints the same settings, one line per photo.
