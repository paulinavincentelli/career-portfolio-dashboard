import json, unittest
from unittest.mock import patch
import job_posting as j

class PostingTests(unittest.TestCase):
    def test_rejected_routes_do_not_fetch(self):
        with patch.object(j,"fetch_page",side_effect=AssertionError):
            for url in ("https://localhost/careers/job/", "http://openai.com/careers/job",
                        "https://openai.com:444/careers/job","https://openai.com@invalid.example/careers/job",
                        "https://openai.com.example/careers/job","https://openai.com/careers/%2e%2e",
                        "https://openai.com\\@foo/careers/job","https://jobs.lever.co/other/"+"0"*36,
                        "https://jobs.ashbyhq.com/openai/other"):
                self.assertEqual(j.posting_details({"url":url})["status"],"unsupported")
    def test_block_private_addresses(self):
        for addr in ("127.0.0.1","10.7.1.4","169.254.1.1","192.168.0.6","224.0.0.1",
                     "::1","::ffff:127.0.0.1","fc00::1","fe80::1"):
            self.assertFalse(j.public_address((0,0,0,None,(addr,443))))
        self.assertTrue(j.public_address((0,0,0,None,("8.8.8.8",443))))
    def test_reject_redirect_before_second_network_call(self):
        class Response:
            status=302
            def getheader(self,key,default=None):
                return "https://openai.com/careers/wrong/" if key=="Location" else default
        class Connection:
            def __init__(self,*args,**kwargs):pass
            def request(self,*args,**kwargs):pass
            def close(self):pass
            def getresponse(self): return Response()
        with patch.object(j,"PinnedHTTPS",side_effect=Connection) as transport:
            with self.assertRaises(ValueError):
                j.fetch_page("https://openai.com/careers/right/","openai","right")
            self.assertEqual(transport.call_count,1)
    def test_openai_grouping_no_false_minimum(self):
        def example(minimum=""):
            return """<meta property="og:title" content="Example Role | OpenAI">
            <h2>Example Role</h2><a href="https://jobs.ashbyhq.com/openai/00000000-0000-4000-8000-000000000001/application">Apply now</a>
            <h2>About the team</h2><p>Cross-functional work across technical support, operations and launch readiness in a regulated consumer-device area.</p>"""+minimum+"""
            <h2>You Might Thrive in This Role If You</h2><ul><li><p>Lead issue triage independently.</p></li><li><p>Build durable processes.</p></li></ul>
            <h2>Nice to Have</h2><ul><li><p>Experience with example domain.</p></li></ul>
            <p><strong>About OpenAI</strong></p><p>Company boilerplate.</p>
            <p>We are an equal opportunity employer, and so on.</p><p>$252K – $280K + Offers Equity</p>"""
        case=("openai","OpenAI","example-role-san-francisco","https://openai.com/careers/example-role-san-francisco/")
        job,good=j.extract(*case,example())
        self.assertTrue(good)
        self.assertEqual(job["basic_qualifications"],[])
        self.assertIn("No separate minimum",job["basic_qualifications_note"])
        self.assertEqual(job["preferred_qualifications"],["Lead issue triage independently.","Build durable processes.","Experience with example domain."])
        self.assertEqual([x["heading"] for x in job["preferred_qualification_sections"]],["You Might Thrive in This Role If You","Nice to Have"])
        self.assertIn("$252,000–$280,000",job["compensation"])
        job,both=j.extract(*case,example("<h3>Minimum Qualifications</h3><ul><li>8+ years direct experience.</li></ul>"))
        self.assertTrue(both)
        self.assertEqual(job["basic_qualifications"],["8+ years direct experience."])
        self.assertNotIn("basic_qualifications_note",job)
    def test_amazon_prose_and_no_preferred_duplicate(self):
        body="""<h1>Sr Manager, Quality</h1><a href="/applicant/jobs/10000001/apply">Apply now</a>
        <h2>Description</h2><p>Lead the organization and partner across engineering, deployment, release readiness, operations and quality teams with a major focus on continuous improvement.</p>
        <h2>Basic Qualifications</h2><p>Position Requirements:<br/>Bachelor's degree or equivalent; eight years of experience.<br/>Three years managing multi-layer teams.</p>
        <h2>Preferred Qualifications</h2><p>Please see job description and the position requirements above.</p><h2>Job details</h2><li>USA, MN, Minneapolis</li>"""
        job,good=j.extract("amazon","Amazon","10000001","https://www.amazon.jobs/en/jobs/10000001",body)
        self.assertTrue(good)
        self.assertEqual(len(job["basic_qualifications"]),2)
        self.assertEqual(job["preferred_qualifications"],[])
        self.assertIn("does not provide a separate preferred",job["preferred_qualifications_note"])
        self.assertEqual(job["location"],"Minneapolis, MN")
    def test_unavailable_or_partial_never_claims_a_missing_section(self):
        path="https://www.amazon.jobs/en/jobs/10000001"
        with patch.object(j,"fetch_page",return_value="<h1>This job is no longer available</h1>"):
            self.assertEqual(j.posting_details({"url":path})["status"],"unavailable")
        with patch.object(j,"fetch_page",return_value=None):
            self.assertIsNone(j.posting_details({"url":path})["job"])
        body="""<h1>Sr Manager, Quality</h1><a href="/applicant/jobs/10000001/apply">Apply now</a>
        <h2>Description</h2><p>Excerpt.</p><h2>Job details</h2>"""
        with patch.object(j,"fetch_page",return_value=body):
            result=j.posting_details({"url":path})
            self.assertEqual(result["status"],"partial")
            self.assertNotIn("basic_qualifications_note",result["job"])

if __name__=="__main__":
    unittest.main()
