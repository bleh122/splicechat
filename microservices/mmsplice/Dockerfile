# syntax=docker/dockerfile:1
FROM python:3.10-slim
WORKDIR /usr/src/app

# acqurie package lists and updates
RUN apt-get update && apt-get install -y --no-install-recommends \
  build-essential \
  python3-dev \
  && rm -rf /var/lib/apt/lists/*
RUN pip install --upgrade pip setuptools wheel

# install compatible numpy version
RUN pip install numpy==1.26.4

#install remaining packages and start
COPY requirements.txt ./
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "mmsplice_service.py"]