import os
import tempfile
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from api import app, recent

class Contracts(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        env=patch.dict(os.environ,ACCESS_CODE="x"*22,DB_PATH=self.tmp.name+"/test.sqlite",CLAUDE_MODEL="stub",ANTHROPIC_API_KEY="stub")
        env.start()
        self.addCleanup(env.stop)
        self.client=TestClient(app)
        self.auth={"Authorization":"Bearer "+"x"*22}
        self.payload={"query":"Budget cap exceeded","ids":["OPS-02"]}
        recent.clear()

    def test_auth(self):
        self.assertEqual(self.client.post("/api/route",json=self.payload).status_code,401)
        self.assertEqual(self.client.get("/api/metrics").status_code,401)

    def test_block_email_and_invalid_source(self):
        for override in [{"query":"example@example.com"},{"ids":["FAKE"]}]:
            self.assertEqual(self.client.post("/api/route",headers=self.auth,json=self.payload|override).status_code,422)

    def test_guardrails(self):
        for chosen,expected in [("OPS-02","OPS-02"),("CS-01","REVIEW"),("INVENTED","REVIEW")]:
            with patch("api.choose",return_value=chosen):
                r=self.client.post("/api/route",headers=self.auth,json=self.payload)
                self.assertEqual(r.json()["id"],expected)

    def test_vote(self):
        self.client.post("/api/feedback",json={"app":"pulse","helpful":True})
        self.assertEqual(self.client.get("/api/metrics",headers=self.auth).json(),[{"app":"pulse","votes":1,"helpful":1}])

    def test_apps(self):
        for path in ["/","/guide/","/pulse/","/guide/playbook.json","/pulse/sample.csv"]:
            self.assertEqual(self.client.get(path).status_code,200)
