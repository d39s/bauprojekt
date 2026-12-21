pipeline {
    agent none
    options {
        ansiColor('xterm')
        disableConcurrentBuilds()
    }
    stages {
        stage('Download') {
            agent {
                kubernetes {
                    inheritFrom 'rclone'
                    defaultContainer 'rclone'
                }
            }
            options {
                skipDefaultCheckout()
            }
            environment {
                NC_URL = credentials('nextcloud-url')
                NC_USERNAME = credentials('nextcloud-username')
                NC_PASSWORD = credentials('nextcloud-password')
            }
            steps {
                downloadNextcloud from: '/Anpassung Referenzen/', to: 'src/assets/referenzen/', extraArgs: [
                    '--include',
                    '/{{referenz-\\d+/[^/]+\\.(json|jpg|png)}}'
                ]
                downloadNextcloud from: '/Anpassung Referenzen/Team/', to: 'src/assets/team-cloud/', extraArgs: [
                    '--include', '/Anleitung.txt',
                    '--include', '/*/Profil.txt',
                    '--include', '/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'
                ]
                sh 'test -s src/assets/team-cloud/Anleitung.txt || { echo "Team-Download unvollständig: Anleitung.txt fehlt"; exit 1; }'
                stash includes: 'src/assets/referenzen/**,src/assets/team-cloud/**', name: 'nextcloud'
            }
        }
        stage('Build') {
            agent {
                kubernetes {
                    inheritFrom 'podman'
                    defaultContainer 'podman'
                }
            }
            steps {
                unstash 'nextcloud'
                podman()
            }
        }
    }
}
