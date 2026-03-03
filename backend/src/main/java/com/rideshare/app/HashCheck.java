import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class HashCheck {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String pass = "Saha@93470";
        String hash = encoder.encode(pass);
        System.out.println("PASSWORD: " + pass);
        System.out.println("NEW_HASH: " + hash);
        System.out.println("MATCH_OLD: " + encoder.matches(pass, "$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK"));
    }
}
