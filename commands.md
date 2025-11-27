Docker Desktop:
Open Docker Desktop -> go to Settings -> Kubernetes -> turn on “Enable Kubernetes”.

Install Ansible and dependencies inside WSL Ubuntu:

Open Ubuntu (WSL).

Run these commands:
sudo apt update
sudo apt install -y ansible python3-pip python3-venv
python3 -m venv ~/ansible-env
source ~/ansible-env/bin/activate
pip install kubernetes
ansible-galaxy collection install kubernetes.core

Navigate to your project inside WSL:
cd /mnt/e/devsprint7/pawBridge

Build Docker images for Kubernetes:
docker build -t pawbridge-backend:latest ./backend
docker build -t pawbridge-frontend:latest --build-arg VITE_API_BASE_URL=http://localhost:8080/api ./frontend

Run the Ansible playbook (this applies the Kubernetes yaml files):
ansible-playbook -i ansible/hosts ansible/deploy.yaml

Check Kubernetes pod status:
kubectl get pods
kubectl get services

To access the project in browser:
Frontend: http://localhost:5173
Backend API: http://localhost:8080

To stop your Kubernetes deployment:
kubectl delete -f ./k8s


-----------------------------------------------------------------------------------

To start locally using docker:
docker compose up -d --build

To stop locally using docker:
docker compose down

-----------------------------------------------------------------------------------

To start kubernetes without ansible:

kubectl apply -f ./k8s

To stop kubernetes without ansible:

kubectl delete -f ./k8s

-----------------------------------------------------------------------------------

To run the backend locally without docker and kubernetes:

cd backend
mvn spring-boot:run

To run the frontend locally without docker and kubernetes:

cd frontend
npm install
npm run dev
