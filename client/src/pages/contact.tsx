import { useState } from "react";
import { Link } from "wouter";
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from "@/config/emailjs";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, AlertCircle } from "lucide-react";

const LIST_YOUR_GROUP = "List your group";
const FIND_AN_ENSEMBLE = "Find an ensemble";

const MESSAGE_PLACEHOLDERS: Record<string, string> = {
  [FIND_AN_ENSEMBLE]: "Tell us what you're looking for...",
  [LIST_YOUR_GROUP]: "",
  "Update your group's listing": "Tell us what needs updated...",
  "Partnership opportunity": "Tell us what you're thinking...",
  Other: "Tell us what's on your mind...",
};

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);

  const isListYourGroup = formData.subject === LIST_YOUR_GROUP;
  const isFindAnEnsemble = formData.subject === FIND_AN_ENSEMBLE;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isListYourGroup) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const templateParams = {
        from_name: formData.name,
        from_email: formData.email,
        subject: formData.subject,
        message: formData.message,
        to_email: EMAILJS_CONFIG.TO_EMAIL
      };

      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID, 
        EMAILJS_CONFIG.TEMPLATE_ID, 
        templateParams, 
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      
      setSubmitStatus("success");
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: ""
      });
    } catch (error) {
      console.error('EmailJS Error:', error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen bg-white dark:bg-dark-bg text-gray-900 dark:text-dark-text">
      <Header />
      
      {/* Page Header */}
      <section className="bg-gradient-to-r from-[#688799] to-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Get in Touch
            </h1>
            <p className="text-xl text-gray-200 max-w-3xl mx-auto mb-6">
              Whether you're a new singer or a seasoned chorister, 
              we're here to help you get connected with the perfect group.
            </p>
            <Link href="/submit-group">
              <Button
                variant="outline"
                className="bg-gold border-gold text-white hover:bg-white hover:border-gold hover:text-gold"
              >
                Want to list your group? Submit it here!
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-16 overflow-x-clip">
        <div className="relative mx-auto w-full max-w-xl px-4 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-opacity ${
                    isListYourGroup ? "opacity-40 pointer-events-none" : ""
                  }`}
                  aria-disabled={isListYourGroup}
                >
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      required={!isListYourGroup}
                      disabled={isListYourGroup}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required={!isListYourGroup}
                      disabled={isListYourGroup}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Select 
                    value={formData.subject} 
                    onValueChange={(value) => handleInputChange("subject", value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={FIND_AN_ENSEMBLE}>Find an ensemble</SelectItem>
                      <SelectItem value={LIST_YOUR_GROUP}>List your group</SelectItem>
                      <SelectItem value="Update your group's listing">Update your group's listing</SelectItem>
                      <SelectItem value="Partnership opportunity">Partnership opportunity</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isListYourGroup && (
                  <Alert className="border-gold bg-gold/5">
                    <AlertDescription className="text-gray-700">
                      To list a new group,{" "}
                      <Link
                        href="/submit-group"
                        className="font-semibold text-gold underline underline-offset-2 hover:text-gold-light"
                      >
                        submit it here
                      </Link>
                      .
                    </AlertDescription>
                  </Alert>
                )}

                <div
                  className={`transition-opacity ${
                    isListYourGroup ? "opacity-40 pointer-events-none" : ""
                  }`}
                  aria-disabled={isListYourGroup}
                >
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    required={!isListYourGroup}
                    disabled={isListYourGroup}
                    rows={6}
                    placeholder={MESSAGE_PLACEHOLDERS[formData.subject] ?? ""}
                    className="mt-1 placeholder:text-gray-400/80"
                  />
                </div>

                {submitStatus && !isListYourGroup && (
                  <Alert className={submitStatus === "success" ? "border-green-500" : "border-red-500"}>
                    {submitStatus === "success" ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    <AlertDescription>
                      {submitStatus === "success" 
                        ? "Thank you! Your message has been sent."
                        : "Sorry, there was an error sending your message. Please try again later."
                      }
                    </AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit" 
                  className={`w-full bg-gold hover:bg-gold-light text-white font-semibold py-3 transition-colors duration-200 ${
                    isListYourGroup ? "opacity-40" : ""
                  }`}
                  disabled={isSubmitting || isListYourGroup}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Absolutely positioned so it never pushes the footer */}
          {isFindAnEnsemble && (
            <aside className="mt-8 lg:mt-0 lg:absolute lg:left-[calc(100%+0.5rem)] lg:top-0 lg:w-[22rem] xl:w-96">
              <div className="lg:sticky lg:top-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg whitespace-nowrap">
                      What to Include in Your Message
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-200">
                      <li className="flex items-start">
                        <span className="text-bullet mr-2">•</span>
                        Your experience level and musical background
                      </li>
                      <li className="flex items-start">
                        <span className="text-bullet mr-2">•</span>
                        Your schedule and availability
                      </li>
                      <li className="flex items-start">
                        <span className="text-bullet mr-2">•</span>
                        Location preferences within the Kansas City metro
                      </li>
                      <li className="flex items-start">
                        <span className="text-bullet mr-2">•</span>
                        Preferred genres or styles of music
                      </li>
                      <li className="flex items-start">
                        <span className="text-bullet mr-2">•</span>
                        Any specific ensembles you're interested in
                      </li>
                      <li className="flex items-start">
                        <span className="text-bullet mr-2">•</span>
                        Questions about audition requirements or expectations
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </aside>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
