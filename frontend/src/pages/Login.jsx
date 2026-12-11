import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoginMutate } from "../services/auth/mutations";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

export default function Login() {
  const { mutate, isPending, } = useLoginMutate()
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function gererSubmit(e) {
    e.preventDefault();
    mutate({ email, password }, {
      onError: () => {
        toast.error("Opps! Something went wrong.")
      },
      onSuccess: ({ user }) => {
        toast.success("Welcome Back " + user.name)
        navigate(user.role === "technicien" ? "/technicien" : "/client");
      }
    })
  }

  return (
    <div className="w-screen h-screen flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
          </CardHeader>
        <CardContent>
          <form onSubmit={gererSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  onChange={(e) => setEmail(e.target.value)}
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </div>
              <div className="grid gap-2">

                <Input
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="*******"
                  id="password" type="password" required />
              </div>
            </div>
            <Button  disabled={isPending||false} type="submit" className="w-full">
            Login
          </Button>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
           </CardFooter>
      </Card>
    </div>
  );
}
