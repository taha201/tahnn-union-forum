import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Send, Users } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useEffect, useRef } from "react";
import { getLoginUrl } from "@/const";

export default function Chat() {
  const { user, isAuthenticated } = useAuth();
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: rooms, isLoading: roomsLoading } = trpc.chat.getRooms.useQuery();
  const { data: messages, isLoading: messagesLoading } = trpc.chat.getMessages.useQuery(
    { roomId: selectedRoomId || 0, limit: 50 },
    { enabled: !!selectedRoomId }
  );
  const { data: allUsers } = trpc.users.getAll.useQuery();
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Set default room
  useEffect(() => {
    if (rooms && rooms.length > 0 && !selectedRoomId) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms, selectedRoomId]);

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedRoomId) return;

    try {
      await sendMessageMutation.mutateAsync({
        roomId: selectedRoomId,
        content: messageInput,
      });
      setMessageInput("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Card className="p-8 text-center border-red-900 bg-slate-800">
          <h1 className="text-2xl font-bold text-red-500 mb-4">الشات العسكري</h1>
          <p className="text-slate-300 mb-6">يجب تسجيل الدخول للوصول إلى الشات</p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-red-600 hover:bg-red-700"
          >
            تسجيل الدخول
          </Button>
        </Card>
      </div>
    );
  }

  const currentRoom = rooms?.find(r => r.id === selectedRoomId);
  const selectedUser = user;

  // Get user info for messages
  const getUserInfo = (userId: number) => {
    return allUsers?.find(u => u.id === userId);
  };

  const isLeaderOrModerator = ["commander", "general", "diplomat", "moderator"].includes(selectedUser?.unionRole || "");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="flex h-screen">
        {/* Sidebar - Rooms */}
        <div className="w-64 border-r border-red-900 bg-slate-950 flex flex-col">
          <div className="p-4 border-b border-red-900">
            <h2 className="text-xl font-bold text-red-500 flex items-center gap-2">
              <Users size={20} />
              غرف الشات
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {roomsLoading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="animate-spin text-red-500" />
              </div>
            ) : (
              rooms?.map((room) => (
                <button
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`w-full text-left p-3 rounded border transition-all ${
                    selectedRoomId === room.id
                      ? "bg-red-900 border-red-600 text-white"
                      : "border-slate-700 hover:border-red-600 hover:bg-slate-800"
                  }`}
                >
                  <div className="font-semibold text-sm">{room.name}</div>
                  <div className="text-xs text-slate-400 mt-1">{room.description}</div>
                  {room.isPrivate && (
                    <div className="text-xs text-yellow-500 mt-1">🔒 خاص</div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          {currentRoom && (
            <div className="border-b border-red-900 bg-slate-950 p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-red-500">{currentRoom.name}</h1>
                  <p className="text-slate-400 text-sm">{currentRoom.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-400">
                    {isLeaderOrModerator && (
                      <span className="text-yellow-500 font-semibold">⚔️ قائد/مشرف</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messagesLoading ? (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="animate-spin text-red-500" size={40} />
              </div>
            ) : messages && messages.length > 0 ? (
              messages.map((msg) => {
                const msgUser = getUserInfo(msg.authorId);
                const isLeader = ["commander", "general", "diplomat", "moderator"].includes(msgUser?.unionRole || "");
                const isCurrentUser = msg.authorId === user?.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg border ${
                        isLeader
                          ? "bg-red-900 border-red-600 shadow-lg shadow-red-900"
                          : "bg-slate-800 border-slate-700"
                      } ${isCurrentUser ? "rounded-br-none" : "rounded-bl-none"}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-bold text-sm ${isLeader ? "text-yellow-300" : "text-slate-300"}`}>
                          {msgUser?.name || "مستخدم"}
                        </span>
                        {isLeader && <span className="text-xs text-yellow-400">⚔️</span>}
                        <span className={`text-xs ${isLeader ? "text-red-200" : "text-slate-500"}`}>
                          {msgUser?.unionRole === "commander" && "قائد"}
                          {msgUser?.unionRole === "general" && "جنرال"}
                          {msgUser?.unionRole === "diplomat" && "دبلوماسي"}
                          {msgUser?.unionRole === "moderator" && "مشرف"}
                        </span>
                      </div>
                      <p className="text-sm break-words">{msg.content}</p>
                      <div className={`text-xs mt-1 ${isLeader ? "text-red-200" : "text-slate-500"}`}>
                        {new Date(msg.createdAt).toLocaleTimeString("ar-SA")}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">
                <p>لا توجد رسائل حتى الآن</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-red-900 bg-slate-950 p-4">
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="اكتب رسالتك هنا..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                disabled={sendMessageMutation.isPending}
                className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!messageInput.trim() || sendMessageMutation.isPending}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {sendMessageMutation.isPending ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Send size={20} />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

